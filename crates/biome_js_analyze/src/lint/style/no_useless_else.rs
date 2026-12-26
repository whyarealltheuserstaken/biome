use std::borrow::Cow;

use biome_analyze::{
    FixKind, Rule, RuleDiagnostic, RuleSource, context::RuleContext, declare_lint_rule,
};
use biome_console::markup;
use biome_diagnostics::Severity;
use biome_js_factory::make;
use biome_js_semantic::{Binding, JsDeclarationKind, Scope, SemanticModel};
use biome_js_syntax::{
    AnyJsBinding, AnyJsIdentifierReference, AnyJsStatement, JsBlockStatement, JsIfStatement,
    JsStatementList, JsSyntaxKind, unescape_js_identifier,
};
use biome_rowan::{
    AstNode, AstNodeList, BatchMutationExt, SyntaxNodeOptionExt, TextRange, TokenText, WalkEvent,
    chain_trivia_pieces, trim_leading_trivia_pieces,
};
use biome_rule_options::no_useless_else::NoUselessElseOptions;
use rustc_hash::FxHashSet;

use crate::JsRuleAction;
use crate::services::semantic::Semantic;
use crate::utils::early_exit::breaks_early;

declare_lint_rule! {
    /// Disallow `else` block when the `if` block breaks early.
    ///
    /// If an `if` block breaks early using a breaking statement (`return`, `break`, `continue`, or `throw`),
    /// then the `else` block becomes useless.
    /// Its contents can be placed outside of the block.
    ///
    /// If an `if` block breaks early using a breaking statement (`return`, `break`, `continue`, or `throw`),
    /// then the `else` block becomes unnecessary.
    /// This is because the content of the `else` block will never be executed in conjunction with the `if` block,
    /// as the breaking statement ensures the control flow exits the `if` block immediately.
    /// Therefore, the `else` block is redundant, and its content can be placed outside of the block,
    /// reducing the indentation level by one.
    ///
    /// The safe fix is omitted when moving the `else` body would redeclare a name or
    /// change which declaration a reference resolves to.
    ///
    /// ## Examples
    ///
    /// ### Invalid
    ///
    /// ```js,expect_diagnostic
    /// while (x > 0) {
    ///     if (f(x)) {
    ///         break;
    ///     } else {
    ///         x++
    ///     }
    /// }
    /// ```
    ///
    /// ```js,expect_diagnostic
    /// function f(x) {
    ///     if (x < 0) {
    ///         return 0;
    ///     } else {
    ///         return x;
    ///     }
    /// }
    /// ```
    ///
    /// ```js,expect_diagnostic
    /// function f(x) {
    ///     if (x < 0) {
    ///         throw new RangeError();
    ///     } else {
    ///         return x;
    ///     }
    /// }
    /// ```
    ///
    /// ### Valid
    ///
    /// ```js
    /// function f(x) {
    ///     if (x < 0) {
    ///         return 0;
    ///     }
    ///     return x;
    /// }
    /// ```
    ///
    /// ```js
    /// function f(x) {
    ///     if (x < 0) {
    ///         console.info("negative number");
    ///     } else if (x > 0) {
    ///         return x;
    ///     } else {
    ///         console.info("number 0");
    ///     }
    /// }
    /// ```
    pub NoUselessElse {
        version: "1.3.0",
        name: "noUselessElse",
        language: "js",
        sources: &[
            RuleSource::Eslint("no-else-return").inspired(),
            RuleSource::Clippy("redundant_else").inspired(),
        ],
        recommended: false,
        severity: Severity::Information,
        fix_kind: FixKind::Safe,
    }
}

impl Rule for NoUselessElse {
    type Query = Semantic<JsIfStatement>;
    type State = JsIfStatement;
    type Signals = Box<[Self::State]>;
    type Options = NoUselessElseOptions;

    fn run(ctx: &RuleContext<Self>) -> Self::Signals {
        let mut result = Vec::new();
        let if_stmt = ctx.query();
        // Check an `if` statement only once.
        if if_stmt.syntax().parent().kind() == Some(JsSyntaxKind::JS_ELSE_CLAUSE) {
            return result.into_boxed_slice();
        }
        let mut if_stmt = Cow::Borrowed(if_stmt);
        while let (Ok(if_consequent), Some(else_clause)) =
            (if_stmt.consequent(), if_stmt.else_clause())
        {
            // if the `if` statement doesn't break early, stop there
            if breaks_early(if_consequent).is_none() {
                break;
            }
            // Otherwise, report the `else` clause as useless
            result.push(if_stmt.into_owned());
            // And check the following `if` statement (if any)
            let Some(stmt) = else_clause
                .alternate()
                .ok()
                .and_then(|alternate| JsIfStatement::cast(alternate.into_syntax()))
            else {
                break;
            };
            if_stmt = Cow::Owned(stmt);
        }
        result.into_boxed_slice()
    }

    fn diagnostic(_ctx: &RuleContext<Self>, if_stmt: &Self::State) -> Option<RuleDiagnostic> {
        let else_clause = if_stmt.else_clause()?;
        Some(RuleDiagnostic::new(
            rule_category!(),
            else_clause.range(),
            markup! {
                "This "<Emphasis>"else"</Emphasis>" clause is unnecessary."
            },
        )
        .note(markup! {
            "The previous branches break early, so the code in the "<Emphasis>"else"</Emphasis>" clause only runs when none of them matched. The clause adds a level of nesting without changing behavior."
        }))
    }

    fn action(ctx: &RuleContext<Self>, if_stmt: &Self::State) -> Option<JsRuleAction> {
        let else_clause = if_stmt.else_clause()?;
        if let Some(stmts_list) = if_stmt.parent::<JsStatementList>() {
            let else_alternative = else_clause.alternate().ok()?;
            if else_hoisting_collides(ctx.model(), if_stmt, &else_alternative) {
                return None;
            }
            let if_pos = stmts_list
                .iter()
                .position(|x| x.syntax() == if_stmt.syntax())?;
            let else_token = else_clause.else_token().ok()?;
            let new_if_stmt = AnyJsStatement::from(if_stmt.clone().with_else_clause(None))
                .with_trailing_trivia_pieces(chain_trivia_pieces(
                    else_token.leading_trivia().pieces(),
                    trim_leading_trivia_pieces(else_token.trailing_trivia().pieces()),
                ))?;
            let prev_stmts = stmts_list.iter().take(if_pos).chain([new_if_stmt]);
            let next_stmts = stmts_list.iter().skip(if_pos + 1);
            // We collect the statements because `chain` is not able to produce an `ExactSizeIterator`.
            let new_stmts: Vec<_> =
                if let AnyJsStatement::JsBlockStatement(else_block_stmts) = else_alternative {
                    prev_stmts
                        .chain(else_block_stmts.statements().iter())
                        .chain(next_stmts)
                        .collect()
                } else {
                    prev_stmts
                        .chain([else_alternative])
                        .chain(next_stmts)
                        .collect()
                };
            let new_stmts_list = make::js_statement_list(new_stmts);
            let mut mutation = ctx.root().begin();
            mutation.replace_node_discard_trivia(stmts_list, new_stmts_list);
            return Some(JsRuleAction::new(
                ctx.metadata().action_category(ctx.category(), ctx.group()),
                ctx.metadata().applicability(),
                markup! { "Omit the "<Emphasis>"else"</Emphasis>" clause." }.to_owned(),
                mutation,
            ));
        }
        None
    }
}

/// Returns `true` when unwrapping `else_alternative` would introduce a binding
/// that collides with the enclosing scope or capture an existing reference.
fn else_hoisting_collides(
    model: &SemanticModel,
    if_stmt: &JsIfStatement,
    else_alternative: &AnyJsStatement,
) -> bool {
    let names = moved_binding_names(model, else_alternative);
    if names.is_empty() {
        return false;
    }

    let destination = model.scope(if_stmt.syntax());
    let else_range = else_alternative.range();
    names.iter().any(|name| {
        destination_redeclares_name(&destination, else_range, name)
            || destination_captures_name(model, &destination, else_range, name)
    })
}

/// Collects names that unwrapping `else_alternative` would move into the
/// enclosing statement list.
fn moved_binding_names(
    model: &SemanticModel,
    else_alternative: &AnyJsStatement,
) -> FxHashSet<TokenText> {
    if let Some(else_block) = else_alternative.as_js_block_statement() {
        return block_scoped_binding_names(model, else_block);
    }

    // An unbraced `else function` still moves the function declaration into the
    // enclosing list. In non-strict mode that declaration is visible before the
    // `else` branch runs.
    let mut names = FxHashSet::default();
    if let Some(name) = annex_b_function_name(else_alternative) {
        names.insert(name);
    }
    names
}

/// Collects names declared directly in `block`, which would move into the
/// enclosing statement list if the block braces were removed.
fn block_scoped_binding_names(
    model: &SemanticModel,
    block: &JsBlockStatement,
) -> FxHashSet<TokenText> {
    let mut names: FxHashSet<_> = model
        .scope(block.syntax())
        .bindings()
        .filter_map(|binding| binding.tree().name_token().ok())
        .map(|name| name.token_text_trimmed())
        .collect();

    // In non-strict mode, function declarations in a block are hoisted out of
    // the block scope, so they are missing from `bindings()`. Labels around
    // those declarations do not change that hoisting.
    for statement in block.statements() {
        if let Some(name) = annex_b_function_name(&statement) {
            names.insert(name);
        }
    }

    names
}

/// Returns the name of a function declaration, including one nested under
/// labels such as `label: function g() {}`.
fn annex_b_function_name(statement: &AnyJsStatement) -> Option<TokenText> {
    let mut current = statement.clone();
    loop {
        if let Some(declaration) = current.as_js_function_declaration() {
            let AnyJsBinding::JsIdentifierBinding(id) = declaration.id().ok()? else {
                return None;
            };
            return id.name_token().ok().map(|name| name.token_text_trimmed());
        }
        current = current.as_js_labeled_statement()?.body().ok()?;
    }
}

/// Returns `true` when `name` is already declared in `destination`, including
/// function parameters, catch parameters, and `var` bindings declared inside
/// `destination`. Bindings declared inside `else_range` are ignored because
/// they are the declarations being moved.
fn destination_redeclares_name(destination: &Scope, else_range: TextRange, name: &TokenText) -> bool {
    if scope_declares_name_outside_else(destination, else_range, name) {
        return true;
    }

    // Function parameters and `var` declarations live in the function scope,
    // while the body is a nested block scope.
    if destination.syntax_kind() == JsSyntaxKind::JS_FUNCTION_BODY
        && destination.parent().is_some_and(|function_scope| {
            scope_declares_name_outside_else(&function_scope, else_range, name)
        })
    {
        return true;
    }

    // Catch parameters live in the catch clause scope, while the body is a
    // nested block scope.
    if destination.syntax_kind() == JsSyntaxKind::JS_BLOCK_STATEMENT
        && destination.parent().is_some_and(|catch_scope| {
            catch_scope.syntax_kind() == JsSyntaxKind::JS_CATCH_CLAUSE
                && scope_declares_name_outside_else(&catch_scope, else_range, name)
        })
    {
        return true;
    }

    hoisted_binding_declared_in_scope(destination, else_range, name)
}

/// Returns `true` when `scope` has a binding named `name` declared outside
/// `else_range`.
fn scope_declares_name_outside_else(scope: &Scope, else_range: TextRange, name: &TokenText) -> bool {
    scope.bindings().any(|binding| {
        binding_has_name(&binding, name) && !else_range.contains_range(binding.range())
    })
}

/// Returns `true` when `binding` was introduced by the identifier `name`.
fn binding_has_name(binding: &Binding, name: &TokenText) -> bool {
    binding.tree().name_token().is_ok_and(|token| {
        unescape_js_identifier(token.text_trimmed()) == unescape_js_identifier(name.text())
    })
}

/// Returns `true` when a `var` or function binding hoisted to the variable
/// scope is declared inside `scope` but outside the `else` block. Moving a
/// lexical declaration of the same name into `scope` would then be a
/// redeclaration.
fn hoisted_binding_declared_in_scope(
    scope: &Scope,
    else_range: TextRange,
    name: &TokenText,
) -> bool {
    let variable_scope = scope
        .ancestors()
        .find(|ancestor| ancestor.is_global_scope() || ancestor.closure().is_some())
        .unwrap_or_else(|| scope.clone());
    variable_scope.bindings().any(|binding| {
        binding_has_name(&binding, name)
            && matches!(
                binding.declaration_kind(),
                JsDeclarationKind::HoistedValue | JsDeclarationKind::Function
            )
            && scope.range().contains_range(binding.range())
            && !else_range.contains_range(binding.range())
    })
}

/// Returns the scope that owns `binding`. Function, class, and type
/// declarations create a nested scope around their identifier, so the binding
/// is resolved through the hoisted scope when one exists.
fn binding_home_scope(model: &SemanticModel, binding: &Binding) -> Scope {
    model
        .scope_hoisted_to(&binding.syntax())
        .unwrap_or_else(|| binding.scope())
}

/// Returns `true` when a reference in `destination` outside the `else` block
/// currently resolves to a binding that unwrapping would shadow.
fn destination_captures_name(
    model: &SemanticModel,
    destination: &Scope,
    else_range: TextRange,
    name: &TokenText,
) -> bool {
    let destination_syntax = destination.syntax();
    let mut events = destination_syntax.preorder_of_kinds(AnyJsIdentifierReference::KIND_SET);
    while let Some(event) = events.next() {
        let WalkEvent::Enter(node) = event else {
            continue;
        };
        if else_range.contains_range(node.text_trimmed_range()) {
            events.skip_subtree();
            continue;
        }
        let Some(reference) = AnyJsIdentifierReference::cast_ref(&node) else {
            continue;
        };
        let Ok(token) = reference.value_token() else {
            continue;
        };
        if unescape_js_identifier(token.text_trimmed()) != unescape_js_identifier(name.text()) {
            continue;
        }
        match model.binding(&reference) {
            None => return true,
            Some(binding) => {
                // A reference outside the `else` block that already resolves to
                // a declaration inside that block is visible through hoisting.
                // Unwrapping can change that initialization.
                if else_range.contains_range(binding.range()) {
                    return true;
                }
                let binding_scope = binding_home_scope(model, &binding);
                // Nested bindings inside the destination still shadow a moved
                // declaration. Any other same-name reference can change meaning
                // after the `else` body is unwrapped.
                if *destination != binding_scope && destination.is_ancestor_of(&binding_scope) {
                    continue;
                }
                return true;
            }
        }
    }
    false
}

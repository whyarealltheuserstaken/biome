---
"@biomejs/biome": patch
---

Fixed [#13128](https://github.com/biomejs/biome/issues/13128): [`useArrowFunction`](https://biomejs.dev/linter/rules/use-arrow-function) no longer reports a function expression that uses `this`, `arguments`, or `new.target` in a computed member name, class `extends` clause, or decorator. Those expressions run with the enclosing function's bindings, so rewriting the function as an arrow function would change behavior.

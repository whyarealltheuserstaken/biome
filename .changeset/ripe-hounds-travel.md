---
"@biomejs/biome": patch
---

Fixed [#13830](https://github.com/biomejs/biome/issues/13830): [`useExplicitType`](https://biomejs.dev/linter/rules/use-explicit-type/) no longer reports initializers such as `{ a: 1 } as const satisfies T`. The rule now looks through `satisfies` to the inner expression, so an initializer that was already allowed remains allowed when `satisfies` is added.

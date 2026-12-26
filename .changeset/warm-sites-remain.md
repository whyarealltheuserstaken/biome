---
"@biomejs/biome": patch
---

Fixed [#13818](https://github.com/biomejs/biome/issues/13818): [`noMisplacedAssertion`](https://biomejs.dev/linter/rules/no-misplaced-assertion/) no longer reports assertions inside Vitest `it.skipIf()`, `it.runIf()`, `test.skipIf()`, and `test.runIf()` callbacks, including chained forms such as `it.concurrent.skipIf()` and `it.skipIf(condition).each(table)`.

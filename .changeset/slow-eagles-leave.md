---
"@biomejs/biome": patch
---

Fixed [#11937](https://github.com/biomejs/biome/issues/11937): [`noUselessElse`](https://biomejs.dev/linter/rules/no-useless-else/) no longer offers a safe fix that would redeclare a name or change which declaration a reference resolves to.

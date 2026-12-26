---
"@biomejs/js-api": patch
---

Fixed [#7814](https://github.com/biomejs/biome/issues/7814): `formatContent()` and `lintContent()` now leave content unchanged and return no diagnostics when the formatter or linter is disabled globally or for the file's language. Protected lockfiles such as `package-lock.json` are also left unchanged.

---
"@biomejs/biome": patch
---

Fixed [#12987](https://github.com/biomejs/biome/issues/12987): [`noUnusedTemplateLiteral`](https://biomejs.dev/linter/rules/no-unused-template-literal/) no longer reports template literals that escape `${` or a backtick, such as `` `\${foo}` ``. The previous safe fix rewrote escaped `${` templates into regular strings that [`noTemplateCurlyInString`](https://biomejs.dev/linter/rules/no-template-curly-in-string/) then reported.

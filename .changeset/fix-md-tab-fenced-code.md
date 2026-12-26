---
"@biomejs/biome": patch
---

Fixed [#13815](https://github.com/biomejs/biome/issues/13815): the Markdown formatter no longer changes the content of a tab-indented fenced code block inside a list item.

```diff
  - unordered
  
    ```
-   	x
+   x
    ```
```

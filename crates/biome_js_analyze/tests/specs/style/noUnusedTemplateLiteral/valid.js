/* should not generate diagnostics */
var foo2 = `bar
has newline`;
var foo3 = `\"bar\"`
var foo4 = `'bar'`
var foo = `bar 'baz'`;

var foo = `back${x}tick`;
var foo = tag`backtick`;
var foo = `something 
else`;
var foo = `\${foo}`;
var foo = `prefix \${foo} suffix`;
var foo = `\\\${foo}`;
var foo = `\\${foo}`;
var foo = `\${`;
var foo = `\``;
var foo = `$\{foo}`;
var foo = `tail \${user_config.path}`;
var foo = `\${foo`;
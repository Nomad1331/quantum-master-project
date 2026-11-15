const fs=require('fs');
let c=fs.readFileSync('src/styles.css','utf8');
c=c.replace("  background: linear-gradient(0deg, rgba(7, 8, 10, 0.96) 0%, rgba(7, 8, 10, 0.55) 42%, rgba(7, 8, 10, 0) 72%);",
"  background:\n    linear-gradient(90deg, rgba(7, 8, 10, 0.97) 0%, rgba(7, 8, 10, 0.88) 30%, rgba(7, 8, 10, 0.28) 56%, rgba(7, 8, 10, 0) 72%),\n    linear-gradient(0deg, rgba(7, 8, 10, 0.9) 0%, rgba(7, 8, 10, 0) 26%);");
fs.writeFileSync('src/styles.css',c);
console.log(c.includes('0.28) 56%')?'ok':'FAIL');

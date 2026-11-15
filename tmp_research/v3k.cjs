const fs=require('fs');
let s=fs.readFileSync('src/styles.css','utf8');
s=s.replace(`  border-top: 1px solid var(--rule);
  padding-top: 9px;
  background: linear-gradient(180deg, rgba(7, 8, 10, 0) 0%, rgba(7, 8, 10, 0.55) 100%);
}`,
`  border: 1px solid var(--rule);
  padding: 11px 13px 9px;
  background: rgba(7, 8, 10, 0.93);
  backdrop-filter: none;
}`);
fs.writeFileSync('src/styles.css',s);
console.log('ok');

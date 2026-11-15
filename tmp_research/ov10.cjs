const fs=require('fs');
let s=fs.readFileSync('src/styles.css','utf8');
s=s.replace("  padding: 9px 0;\n  border-bottom: 1px solid var(--rule-soft);","  padding: 7px 0;\n  border-bottom: 1px solid var(--rule-soft);");
s=s.replace("  margin: 0 0 22px;\n  max-width: 40ch;","  margin: 0 0 17px;\n  max-width: 40ch;");
s=s.replace(".note {\n  margin: 14px 0 0;\n  font-size: 11.5px;\n  line-height: 1.5;",".note {\n  margin: 10px 0 0;\n  font-size: 11px;\n  line-height: 1.45;");
s=s.replace("  margin: 0 0 14px;\n  text-wrap: balance;","  margin: 0 0 12px;\n  text-wrap: balance;");
fs.writeFileSync('src/styles.css',s);

let b=fs.readFileSync('src/script/beats.ts','utf8');
b=b.replace("'Hover any cell to read its binary coordinate. 2^N is how many secrets are possible; N is how many queries a classical machine needs, one bit per query. The quantum pass needs one, whatever N is.'",
            "''");
fs.writeFileSync('src/script/beats.ts',b);

let a=fs.readFileSync('src/stations/AnswerSpace.ts','utf8');
a=a.replace(`      note:
        'Hover any cell to read its binary coordinate. 2^N is how many secrets are possible; N is how many queries a classical machine needs, one bit per query. The quantum pass needs one, whatever N is.',`,
`      note: 'Hover any cell to read its binary coordinate. 2^N secrets, N classical queries, 1 quantum query.',`);
fs.writeFileSync('src/stations/AnswerSpace.ts',a);
console.log('ok');

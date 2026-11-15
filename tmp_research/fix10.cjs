const fs=require('fs');
let s=fs.readFileSync('src/stations/Trojan.ts','utf8');
s=s.replace("        { label: 'Added gates', value: this.planted ? '112' : '0' },",
            "        { label: 'Trojan', value: this.planted ? 'embedded' : 'none' },");
fs.writeFileSync('src/stations/Trojan.ts',s);
console.log(s.includes("'embedded'")?'ok':'FAIL');

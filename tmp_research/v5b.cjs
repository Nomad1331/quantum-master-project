const fs=require('fs');
let c=fs.readFileSync('src/stations/Cryostat.ts','utf8');
c=c.replace("    const mk = (text: string, color: string, key: QState) => {","    const mk = (text: string, color: string) => {");
c=c.replace("      '0': mk('|0⟩', '#9df4ff', '0'),","      '0': mk('|0⟩', '#9df4ff'),");
c=c.replace("      '1': mk('|1⟩', '#ff86c6', '1'),","      '1': mk('|1⟩', '#ff86c6'),");
c=c.replace("      '+': mk('|+⟩', '#ffffff', '+'),","      '+': mk('|+⟩', '#ffffff'),");
c=c.replace("      '-': mk('|−⟩', '#ffc169', '-'),","      '-': mk('|−⟩', '#ffc169'),");
fs.writeFileSync('src/stations/Cryostat.ts',c);
console.log('ok');

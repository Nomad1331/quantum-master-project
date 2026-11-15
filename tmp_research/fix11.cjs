const fs=require('fs');
let c=fs.readFileSync('src/stations/Cliff.ts','utf8');
c=c.replace("l1.position.set(0, 0.1, 3.05);","l1.position.set(0, -0.34, 3.5);");
c=c.replace("look: [0, 0.35, 0],","look: [0, 0.12, 0],");
fs.writeFileSync('src/stations/Cliff.ts',c);
console.log('ok');

const fs=require('fs');
let t=fs.readFileSync('src/stations/Trojan.ts','utf8');
t=t.replace("pos: [0.9, 4.6, 7.4],","pos: [0.85, 3.9, 6.2],");
t=t.replace("look: [0, -0.1, 0],","look: [0, 0.35, 0],");
fs.writeFileSync('src/stations/Trojan.ts',t);
console.log('ok');

const fs=require('fs');
let c=fs.readFileSync('src/stations/Cryostat.ts','utf8');
// look at the die from below the canister, not through it
c=c.replace("? { pos: [0.75, -2.55, 5.3], look: [0, CHIP_Y + 0.1, 0], fov: 32, bias: 0.1 }",
            "? { pos: [0.6, -4.1, 4.7], look: [0, CHIP_Y + 0.05, 0], fov: 32, bias: 0.1 }");
fs.writeFileSync('src/stations/Cryostat.ts',c);
let s=fs.readFileSync('src/styles.css','utf8');
s=s.replace("  bottom: calc(clamp(18px, 2.6vh, 30px) + 118px);","  bottom: calc(clamp(18px, 2.6vh, 30px) + 132px);");
fs.writeFileSync('src/styles.css',s);
console.log('ok');

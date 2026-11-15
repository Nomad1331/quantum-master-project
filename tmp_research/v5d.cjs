const fs=require('fs');
let c=fs.readFileSync('src/stations/Cryostat.ts','utf8');
c=c.replace("const CHIP_Y = -4.78;","const CHIP_Y = -5.35;");
c=c.replace("? { pos: [0.6, -4.1, 4.7], look: [0, CHIP_Y + 0.05, 0], fov: 32, bias: 0.1 }",
            "? { pos: [0.55, -4.55, 5.2], look: [0, CHIP_Y + 0.08, 0], fov: 32, bias: 0.1 }");
c=c.replace("      sp.position.set(0, 1.15, 1.15);","      sp.position.set(0, 0.85, 0.95);");
c=c.replace("const sp = textSprite(text, { color, worldHeight: 0.36 });","const sp = textSprite(text, { color, worldHeight: 0.3 });");
fs.writeFileSync('src/stations/Cryostat.ts',c);
console.log('ok');

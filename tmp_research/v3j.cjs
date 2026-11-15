const fs=require('fs');
let c=fs.readFileSync('src/stations/Cryostat.ts','utf8');
c=c.replace("import { clamp, glowSprite, textSprite } from '../engine/pick';","import { clamp, textSprite } from '../engine/pick';");
c=c.replace("      if ((o as THREE.Line).isLine) o.geometry.dispose();",
            "      const l = o as THREE.Line;\n      if (l.isLine) l.geometry.dispose();");
fs.writeFileSync('src/stations/Cryostat.ts',c);
console.log('ok');

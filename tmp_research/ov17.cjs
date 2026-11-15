const fs=require('fs');
let c=fs.readFileSync('src/stations/chandelier.ts','utf8');
c=c.replace("  gold.envMapIntensity = 1.7;\n  gold.roughness = 0.28;\n  gold.clearcoat = 0.2;",
            "  gold.envMapIntensity = 1.05;\n  gold.roughness = 0.4;\n  gold.clearcoat = 0.12;");
c=c.replace("         vec3 cGold  = vec3(1.00, 0.700, 0.330);","         vec3 cGold  = vec3(1.00, 0.660, 0.235);");
fs.writeFileSync('src/stations/chandelier.ts',c);
console.log('ok');

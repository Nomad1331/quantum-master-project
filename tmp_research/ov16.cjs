const fs=require('fs');
let c=fs.readFileSync('src/stations/chandelier.ts','utf8');
c=c.replace("         diffuseColor.rgb = mix(cGold, cSteel, smoothstep(0.84, 0.99, hT));\n         diffuseColor.rgb = mix(diffuseColor.rgb, cIce, uFrost * 0.34);",
            "         diffuseColor.rgb = mix(cGold, cSteel, smoothstep(0.93, 1.0, hT));\n         diffuseColor.rgb = mix(diffuseColor.rgb, cIce, uFrost * 0.18);");
fs.writeFileSync('src/stations/chandelier.ts',c);
let s=fs.readFileSync('src/stations/Standby.ts','utf8');
s=s.replace("this.chandelier.setCold(0.62);","this.chandelier.setCold(0.28);");
fs.writeFileSync('src/stations/Standby.ts',s);
console.log('ok');

const fs=require('fs');
let h=fs.readFileSync('src/stations/HeavyHex.ts','utf8');
h=h.replace("import { glowSprite, pick } from '../engine/pick';","import { glowSprite, pick, textSprite } from '../engine/pick';");
h=h.replace(/const MEASURED = \[[\s\S]*?\];\n\n/,"");
fs.writeFileSync('src/stations/HeavyHex.ts',h);

let a=fs.readFileSync('src/stations/AnswerSpace.ts','utf8');
a=a.replace("const C_ANSWER = new THREE.Color(0xffffff);\n","");
a=a.replace("  private hoverLane: 0 | 1 | null = null;\n","");
a=a.replace("      this.hoverLane = lane.phase;\n","");
a=a.replace("      const front = -1 - ((lane.t % stepLen) / stepLen) * 2;","      const front = -1 - ((lane.t % stepLen) / stepLen) * 2;\n      const spanXw = lane.dims[0] * lane.gap;\n      void spanXw;");
a=a.replace("      const spanX = lane.dims[0] * lane.gap;\n","");
a=a.replace("    void spanXUnused;\n","");
a=a.replace("\nconst spanXUnused = 0;\n","");
fs.writeFileSync('src/stations/AnswerSpace.ts',a);
console.log('ok');

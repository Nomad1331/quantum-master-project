const fs=require('fs');
let a=fs.readFileSync('src/stations/AnswerSpace.ts','utf8');
a=a.replace("    const cell = Math.max(0.075, 0.115 * Math.pow(4096 / n, 0.16));\n    const gap = cell / 0.56;",
            "    // three parts air to one part cell: a dense grid of adjacent cubes reads as\n    // a solid slab at any projector distance, which is exactly what it is not\n    const cell = Math.max(0.055, 0.078 * Math.pow(4096 / n, 0.16));\n    const gap = cell / 0.34;");
a=a.replace("      this.highlight.scale.setScalar(lane.cell * 1.5);","      this.highlight.scale.setScalar(lane.cell * 2.6);");
a=a.replace("        col.copy(base).multiplyScalar(shade + flash);","        col.copy(base).multiplyScalar((shade + flash) * 1.35);");
fs.writeFileSync('src/stations/AnswerSpace.ts',a);
console.log('ok');

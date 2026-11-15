const fs=require('fs');
let a=fs.readFileSync('src/stations/AnswerSpace.ts','utf8');

a=a.replace("    const cell = Math.max(0.08, 0.125 * Math.pow(4096 / n, 0.16));\n    const gap = cell / 0.72;",
            "    const cell = Math.max(0.075, 0.115 * Math.pow(4096 / n, 0.16));\n    const gap = cell / 0.56;");

// depth + height shading so faces read as a lattice, not a slab
a=a.replace("        const shade = 0.4 + ((y + 2) / 4) * 0.5;\n        col.copy(base).multiplyScalar(shade + flash);",
            "        const shade = 0.3 + ((y + 2.2) / 4.4) * 0.34 + ((z + 2.2) / 4.4) * 0.3;\n        col.copy(base).multiplyScalar(shade + flash);");

// laser plane: just past the volume, far less obtrusive
a=a.replace("      g.scale.set(lane.dims[2] * lane.gap * 1.5, lane.dims[1] * lane.gap * 1.5, 1);",
            "      g.scale.set(lane.dims[2] * lane.gap * 1.05, lane.dims[1] * lane.gap * 1.05, 1);");
a=a.replace("      (g.material as THREE.MeshBasicMaterial).opacity = 0.24 + Math.sin(elapsed * 22) * 0.06;",
            "      (g.material as THREE.MeshBasicMaterial).opacity = 0.13 + Math.sin(elapsed * 22) * 0.04;");

// labels in front of the volumes, not under them
a=a.replace(`    const topY = -(dims[1] * gap) / 2 - 0.34;
    const ll = textSprite('CLASSICAL \u00b7 N QUERIES', { color: '#ffb347', worldHeight: 0.19 });
    ll.position.set(-spanX, topY, 0);
    this.group.add(ll);
    const lr = textSprite('QUANTUM \u00b7 1 QUERY', { color: '#46e6ff', worldHeight: 0.19 });
    lr.position.set(spanX, topY, 0);`,
`    const labY = -(dims[1] * gap) / 2 - 0.3;
    const labZ = (dims[2] * gap) / 2 + 0.2;
    const ll = textSprite('CLASSICAL \u00b7 N QUERIES', { color: '#ffb347', worldHeight: 0.19 });
    ll.position.set(-spanX, labY, labZ);
    this.group.add(ll);
    const lr = textSprite('QUANTUM \u00b7 1 QUERY', { color: '#46e6ff', worldHeight: 0.19 });
    lr.position.set(spanX, labY, labZ);`);
fs.writeFileSync('src/stations/AnswerSpace.ts',a);
console.log('ok');

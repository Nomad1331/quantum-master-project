const fs=require('fs');
let s=fs.readFileSync('src/stations/Trojan.ts','utf8');
// per-trace material clone: sharing mat.copper meant colouring one trace recoloured everything
s=s.replace("const tr = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.02, 0.07), mat.copper);",
            "const tr = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.02, 0.07), mat.copper.clone());");
// drop the oversized gold caps
s=s.replace(`      const edge = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.02, 2.94), mat.brass);
      edge.position.set(x, 0.235, 0);
      this.group.add(edge);`,
`      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.015, 2.7), mat.ceramic);
      edge.position.set(x, 0.238, 0);
      this.group.add(edge);`);
s=s.replace("pos: [0.7, 3.5, 6.4],","pos: [0.9, 5.2, 8.6],");
s=s.replace("look: [0, 0.1, 0],","look: [0, -0.15, 0],");
s=s.replace("this.label.position.set(0, 0.1, 2.15);","this.label.position.set(0, -0.62, 2.5);");
// dispose the cloned trace materials
s=s.replace("    this.probeGlow.material.dispose();","    for (const m of this.traceMeshes) (m.material as THREE.Material).dispose();\n    this.probeGlow.material.dispose();");
fs.writeFileSync('src/stations/Trojan.ts',s);
console.log('ok');

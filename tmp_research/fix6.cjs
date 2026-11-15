const fs=require('fs');
let s=fs.readFileSync('src/stations/Eavesdropper.ts','utf8');
s=s.replace("const face = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.5, 0.02), mat.emitQuantum);",
 "const faceMat = new THREE.MeshBasicMaterial({ color: 0x2f7d93, toneMapped: false });\n      const face = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.36, 0.02), faceMat);");
s=s.replace("const SPEED = 0.42;","const SPEED = 0.78;");
s=s.replace("      m.opacity = this.eveActive ? 0.55 : 1;","      m.opacity = this.eveActive ? 0.72 : 1;");
fs.writeFileSync('src/stations/Eavesdropper.ts',s);
console.log('ok');

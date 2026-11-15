const fs=require('fs');
// ---- Eavesdropper: a fibre you can actually see
let e=fs.readFileSync('src/stations/Eavesdropper.ts','utf8');
e=e.replace("new THREE.CylinderGeometry(0.05, 0.05, AX * 2 + 0.6, 16, 1, false),","new THREE.CylinderGeometry(0.075, 0.075, AX * 2 + 0.6, 20, 1, false),");
e=e.replace("        opacity: 0.28,\n        emissive: new THREE.Color(0x3fe4ff),\n        emissiveIntensity: 0.5,","        opacity: 0.5,\n        emissive: new THREE.Color(0x3fe4ff),\n        emissiveIntensity: 1.7,");
e=e.replace("pos: [0.3, 2.2, 10.2],","pos: [0.3, 2.0, 8.8],");
e=e.replace("          tone: 'alert',\n        };","          tone: qber > 5 ? 'alert' : 'quantum',\n        };");
e=e.replace("        tone: 'alert',\n      },\n      status: this.eveActive","        tone: 'alert',\n      },\n      status: this.eveActive");
fs.writeFileSync('src/stations/Eavesdropper.ts',e);

// ---- Trojan: dark die, sensible idle verdict, closer camera
let t=fs.readFileSync('src/stations/Trojan.ts','utf8');
t=t.replace("    const die = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.26, 3.8), mat.silicon);",
`    const dieMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0e14,
      metalness: 0.4,
      roughness: 0.5,
      envMapIntensity: 0.4,
    });
    const die = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.26, 3.8), dieMat);`);
t=t.replace("pos: [0.9, 5.0, 8.2],","pos: [0.9, 4.6, 7.4],");
t=t.replace("            ? 'ARMED'\n            : '\u2014';","            ? 'ARMED'\n            : 'CLEAN';");
fs.writeFileSync('src/stations/Trojan.ts',t);
console.log('ok');

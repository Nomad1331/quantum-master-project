const fs=require('fs');
let s=fs.readFileSync('src/stations/HeavyHex.ts','utf8');

// add a path-bond overlay
s=s.replace(`    this.packet = glowSprite(0xffd08a, 0.6, 0);`,
`    // the route itself, drawn over the lattice
    const pathGeo = new THREE.BufferGeometry();
    pathGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(127 * 6), 3));
    pathGeo.setDrawRange(0, 0);
    this.pathLine = new THREE.LineSegments(pathGeo, engine.mat.wireThermal);
    this.group.add(this.pathLine);

    this.packet = glowSprite(0xffd08a, 0.6, 0);`);

s=s.replace(`  private packet: THREE.Sprite;`, `  private packet: THREE.Sprite;
  private pathLine: THREE.LineSegments;`);

s=s.replace(`    this.paint();
  }

  private paint() {`,
`    this.paint();
    this.paintPath();
  }

  private paintPath() {
    const attr = this.pathLine.geometry.getAttribute('position') as THREE.BufferAttribute;
    let k = 0;
    for (let i = 0; i < this.path.length - 1; i++) {
      const p = this.world[this.path[i]];
      const q = this.world[this.path[i + 1]];
      attr.setXYZ(k++, p.x, p.y + 0.01, p.z);
      attr.setXYZ(k++, q.x, q.y + 0.01, q.z);
    }
    attr.needsUpdate = true;
    this.pathLine.geometry.setDrawRange(0, k);
  }

  private paint() {`);

// drop the floating label
s=s.replace(`    this.label = textSprite('IBM EAGLE r3 \u00b7 127 QUBITS \u00b7 144 BONDS', {
      color: '#6f7a89',
      worldHeight: 0.19,
    });
    this.label.position.set(0, 0.1, 4.45);
    this.group.add(this.label);`, '');
s=s.replace(`    (this.label.material as THREE.SpriteMaterial).dispose();\n`, '');
s=s.replace(`  private label: THREE.Sprite;\n`, '');
s=s.replace(`import { glowSprite, pick, textSprite } from '../engine/pick';`, `import { glowSprite, pick } from '../engine/pick';`);

// clear path on reset/clear
s=s.replace(`      this.path = [];
      this.running = false;
      this.paint();`, `      this.path = [];
      this.running = false;
      this.paint();
      this.paintPath();`);
fs.writeFileSync('src/stations/HeavyHex.ts',s);
console.log(s.includes('paintPath')?'patched':'FAIL');

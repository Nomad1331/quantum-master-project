const fs=require('fs');
let c=fs.readFileSync('src/stations/Cryostat.ts','utf8');

c=c.replace("  private pads: THREE.Mesh[] = [];\n  private junction!: THREE.Mesh;\n  private lead: THREE.Line;","  private lead: THREE.Line;\n  private label0: THREE.Sprite;\n  private labelPlus: THREE.Sprite;");
c=c.replace("      this.pads.push(pad);\n      this.inset.add(pad);","      this.inset.add(pad);");
c=c.replace(`    this.junction = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.09, 0.1),
      new THREE.MeshPhysicalMaterial({ color: 0xb98c42, metalness: 1, roughness: 0.3, envMapIntensity: 1.2 }),
    );
    this.junction.position.y = 0.06;
    this.inset.add(this.junction);`,
`    const junction = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.09, 0.1),
      new THREE.MeshPhysicalMaterial({ color: 0xb98c42, metalness: 1, roughness: 0.3, envMapIntensity: 1.2 }),
    );
    junction.position.y = 0.06;
    this.inset.add(junction);`);

c=c.replace(`    this.stateLabel = textSprite('|0⟩', { color: '#9df4ff', worldHeight: 0.34 });
    this.stateLabel.position.set(0, 0.34, 0.72);
    this.inset.add(this.stateLabel);`,
`    this.label0 = textSprite('|0⟩', { color: '#9df4ff', worldHeight: 0.32 });
    this.label0.position.set(0, 0.32, 0.7);
    this.inset.add(this.label0);
    this.labelPlus = textSprite('|+⟩', { color: '#ffffff', worldHeight: 0.32 });
    this.labelPlus.position.set(0, 0.32, 0.7);
    this.labelPlus.visible = false;
    this.inset.add(this.labelPlus);`);

c=c.replace("  private stateLabel: THREE.Sprite;\n\n","");
c=c.replace("      (this.stateLabel.material as THREE.SpriteMaterial).map?.dispose();\n","");
c=c.replace(`      this.ring.scale.setScalar(1 + Math.sin(elapsed * 7.5) * 0.05);`,
`      this.ring.scale.setScalar(1 + Math.sin(elapsed * 7.5) * 0.05);
      this.label0.visible = this.pulse !== 'arrived';
      this.labelPlus.visible = this.pulse === 'arrived';`);
c=c.replace("    (this.stateLabel.material as THREE.SpriteMaterial).dispose();",
            "    (this.label0.material as THREE.SpriteMaterial).dispose();\n    (this.labelPlus.material as THREE.SpriteMaterial).dispose();");
fs.writeFileSync('src/stations/Cryostat.ts',c);
console.log('ok');

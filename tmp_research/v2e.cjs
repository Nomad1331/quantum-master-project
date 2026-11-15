const fs=require('fs');
let c=fs.readFileSync('src/stations/Cliff.ts','utf8');

c=c.replace("  private mesh: THREE.InstancedMesh;","  private mesh: THREE.InstancedMesh;\n  private tether: THREE.LineSegments;\n  private tetherPos: Float32Array;");

c=c.replace(`    this.mesh.frustumCulled = false;
    this.group.add(this.mesh);`,
`    this.mesh.frustumCulled = false;
    this.group.add(this.mesh);

    // one faint vertical line per drifted shot: from where it landed on the
    // 100% floor to where decoherence actually put it
    this.tetherPos = new Float32Array(SHOTS * 6);
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.BufferAttribute(this.tetherPos, 3));
    tg.setDrawRange(0, 0);
    this.tether = new THREE.LineSegments(
      tg,
      new THREE.LineBasicMaterial({ color: 0xff3159, transparent: true, opacity: 0.28 }),
    );
    this.tether.frustumCulled = false;
    this.group.add(this.tether);`);

c=c.replace(`      this.mesh.setMatrixAt(i, m);`,
`      this.mesh.setMatrixAt(i, m);

      if (o > 0.03) {
        const j = i * 6;
        this.tetherPos[j] = p.x;
        this.tetherPos[j + 1] = p.y;
        this.tetherPos[j + 2] = p.z;
        this.tetherPos[j + 3] = p.x;
        this.tetherPos[j + 4] = p.y + o * (0.9 + (i % 7) * 0.16);
        this.tetherPos[j + 5] = p.z + o * 0.18;
        draw += 2;
      }`);

c=c.replace("    const k = dt > 0 ? Math.min(1, dt * 3.2) : 1;","    const k = dt > 0 ? Math.min(1, dt * 3.2) : 1;\n    let draw = 0;");

c=c.replace(`    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }`,
`    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    (this.tether.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    this.tether.geometry.setDrawRange(0, draw);
  }`);

c=c.replace(`      note:
        'These five points are our decoherence model fitted to Eagle r3 calibration, not a live queue: ibm_brisbane was retired in November 2025. The ideal line is AerSimulator.',`,
`      chart: {
        title: 'Ground-truth fidelity',
        caption: '1,024 shots per tier \u00b7 measured',
        min: 55,
        max: 100,
        points: TIERS.map((x) => ({ label: String(x.n), value: this.mode === 'ideal' ? 100 : x.fid })),
        active: Math.max(0, TIERS.findIndex((x) => x.n === this.tier)),
      },
      note:
        'Our decoherence model fitted to Eagle r3 calibration, not a live queue: ibm_brisbane was retired in November 2025. The ideal line is AerSimulator.',`);

c=c.replace("    this.sphere.dispose();","    this.sphere.dispose();\n    this.tether.geometry.dispose();\n    (this.tether.material as THREE.Material).dispose();");
fs.writeFileSync('src/stations/Cliff.ts',c);
console.log('cliff ok');

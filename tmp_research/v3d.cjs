const fs=require('fs');
let a=fs.readFileSync('src/stations/AnswerSpace.ts','utf8');

// ---- scan starts on the face nearest the camera
a=a.replace(`    const gx = i % dx;
    const gy = Math.floor(i / dx) % dy;
    const gz = Math.floor(i / (dx * dy));`,
`    const gx = i % dx;
    const gy = Math.floor(i / dx) % dy;
    // z is flipped so index 0 is the front-bottom-left cube, not the far corner
    const gz = lane.dims[2] - 1 - (Math.floor(i / (dx * dy)) % lane.dims[2]);`);

// ---- hover: filled white cube with a black edge, exactly the cube's size
a=a.replace(`    const hg = new THREE.BoxGeometry(1, 1, 1);
    this.highlight = new THREE.LineSegments(
      new THREE.EdgesGeometry(hg),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, toneMapped: false }),
    );
    hg.dispose();
    this.highlight.visible = false;
    this.group.add(this.highlight);`,
`    const hg = new THREE.BoxGeometry(1, 1, 1);
    this.highlight = new THREE.LineSegments(
      new THREE.EdgesGeometry(hg),
      new THREE.LineBasicMaterial({ color: 0x000000, toneMapped: false }),
    );
    hg.dispose();
    this.highlight.visible = false;
    this.group.add(this.highlight);

    this.highlightFill = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
    );
    this.highlightFill.visible = false;
    this.group.add(this.highlightFill);`);
a=a.replace("  private highlight: THREE.LineSegments;","  private highlight: THREE.LineSegments;\n  private highlightFill: THREE.Mesh;");

a=a.replace(`      const [lx, ly, lz] = this.cellPos(lane, idx);
      this.highlight.position.copy(lane.mesh.localToWorld(new THREE.Vector3(lx, ly, lz)));
      this.highlight.rotation.copy(lane.mesh.rotation);
      this.highlight.scale.setScalar(lane.cell * 2.6);
      this.highlight.visible = true;
      this.hoverCell = idx;
      found = true;
      break;`,
`      // a destroyed cube is not a thing any more: it cannot be pointed at
      if (!lane.alive[idx]) continue;
      const [lx, ly, lz] = this.cellPos(lane, idx);
      const w = lane.mesh.localToWorld(new THREE.Vector3(lx, ly, lz));
      this.highlight.position.copy(w);
      this.highlight.rotation.copy(lane.mesh.rotation);
      this.highlight.scale.setScalar(lane.cell * 1.02);
      this.highlight.visible = true;
      this.highlightFill.position.copy(w);
      this.highlightFill.rotation.copy(lane.mesh.rotation);
      this.highlightFill.scale.setScalar(lane.cell * 0.98);
      this.highlightFill.visible = true;
      this.hoverCell = idx;
      found = true;
      break;`);
a=a.replace(`    if (!found) {
      this.highlight.visible = false;
      this.hoverCell = -1;
    }`,
`    if (!found) {
      this.highlight.visible = false;
      this.highlightFill.visible = false;
      this.hoverCell = -1;
    }`);
a=a.replace("    this.highlight.visible = false;\n    this.dustLife.fill(0);","    this.highlight.visible = false;\n    this.highlightFill.visible = false;\n    this.dustLife.fill(0);");

// ---- paint: a cube at the sweep front is lit, not passed through
a=a.replace("  private paint(lane: Lane, flash = 0) {","  private paint(lane: Lane, flash = 0, front = -1) {");
a=a.replace(`      if (isAnswer) {
        col.setRGB(1, 1, 1).multiplyScalar(2.6);
      } else if (!on) {`,
`      const gx = i % lane.dims[0];
      if (isAnswer) {
        col.setRGB(1, 1, 1).multiplyScalar(2.6);
      } else if (front >= 0 && Math.abs(gx + 0.5 - front) < 1.15) {
        col.setRGB(1, 1, 1).multiplyScalar(3.2);
      } else if (!on) {`);
fs.writeFileSync('src/stations/AnswerSpace.ts',a);
console.log('a1');

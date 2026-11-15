const fs=require('fs');
let a=fs.readFileSync('src/stations/AnswerSpace.ts','utf8');

// a slight tilt keeps the volume readable; the highlight now shares the block's
// own transform, so the box matches the cube exactly (that was the real bug)
a=a.replace("      mesh.rotation.set(0, 0, 0);","      mesh.rotation.set(0.09, -0.3, 0);\n      mesh.updateMatrixWorld(true);");

// hover: unproject into the block's local space instead of assuming it is axis-aligned
a=a.replace(`      // world → lane-local grid coordinates
      const local = hit.clone().sub(new THREE.Vector3(lane.x, 0, 0));`,
`      // world → the block's own space, so the mapping survives its rotation
      const local = lane.mesh.worldToLocal(hit.clone());`);

a=a.replace(`      const [lx, ly, lz] = this.cellPos(lane, idx);
      this.highlight.position.set(lane.x + lx, ly, lz);
      this.highlight.scale.setScalar(lane.cell * 2.6);`,
`      const [lx, ly, lz] = this.cellPos(lane, idx);
      this.highlight.position.copy(lane.mesh.localToWorld(new THREE.Vector3(lx, ly, lz)));
      this.highlight.rotation.copy(lane.mesh.rotation);
      this.highlight.scale.setScalar(lane.cell * 2.6);`);

// the classical probe marker has to live in the same rotated space
a=a.replace(`        const [px, py, pz] = this.cellPos(lane, idx);
        g.visible = true;
        g.scale.set(lane.cell * 4.2, lane.cell * 4.2, 1);
        g.rotation.set(0, 0, 0);
        g.position.set(lane.x + px, py, pz + 0.02);`,
`        const [px, py, pz] = this.cellPos(lane, idx);
        g.visible = true;
        g.scale.set(lane.cell * 4.2, lane.cell * 4.2, 1);
        g.rotation.copy(lane.mesh.rotation);
        g.position.copy(lane.mesh.localToWorld(new THREE.Vector3(px, py, pz + 0.02)));`);

// the sweeping sheet stays in world space, but its centre must follow the block
a=a.replace("      g.position.set(lane.x + half * (1 - 2 * k), 0, 0);","      g.position.set(lane.x + half * (1 - 2 * k), 0, 0);");
fs.writeFileSync('src/stations/AnswerSpace.ts',a);
console.log('ok');

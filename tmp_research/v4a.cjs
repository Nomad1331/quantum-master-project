const fs=require('fs');
let a=fs.readFileSync('src/stations/AnswerSpace.ts','utf8');

// ---- hover was mirrored: cellPos flips z, the inverse mapping did not
a=a.replace(`      const gz = Math.round(local.z / lane.gap + (lane.dims[2] - 1) / 2);
      if (gx < 0 || gy < 0 || gz < 0 || gx >= dx || gy >= dy || gz >= lane.dims[2]) continue;
      const idx = gx + gy * dx + gz * dx * dy;`,
`      const gzSpace = Math.round(local.z / lane.gap + (lane.dims[2] - 1) / 2);
      if (gx < 0 || gy < 0 || gzSpace < 0 || gx >= dx || gy >= dy || gzSpace >= lane.dims[2]) continue;
      // cellPos flips z so index 0 is the near corner; undo that here or the
      // highlight lands on the cube at the far end
      const gz = lane.dims[2] - 1 - gzSpace;
      const idx = gx + gy * dx + gz * dx * dy;`);

// ---- lane keeps the cube it is currently testing
a=a.replace("  cursor: number;\n  acc: number;","  cursor: number;\n  acc: number;\n  mark: number;");
a=a.replace("        cursor: 0,\n        acc: 0,","        cursor: 0,\n        acc: 0,\n        mark: -1,");
a=a.replace("      l.cursor = 0;\n      l.acc = 0;","      l.cursor = 0;\n      l.acc = 0;\n      l.mark = -1;");
a=a.replace("      r.cursor = 0;\n      r.acc = 0;","      r.cursor = 0;\n      r.acc = 0;\n      r.mark = -1;");
a=a.replace("      lane.mode = 'idle';\n      lane.step = 0;","      lane.mode = 'idle';\n      lane.mark = -1;\n      lane.step = 0;");

// ---- classical: the cube itself turns green, then dies, then the next one
a=a.replace(`        lane.acc += dt;
        if (lane.acc >= lane.speed && lane.cursor < lane.n) {
          lane.acc = 0;
          if (lane.cursor !== lane.answer) lane.alive[lane.cursor] = 0;
          lane.cursor += 1;
          this.paint(lane);
          if (lane.cursor % 8 === 0) this.spawnDust(lane, 0);
        }
        const idx = Math.min(lane.n - 1, lane.cursor);
        const [px, py, pz] = this.cellPos(lane, idx);
        g.visible = true;
        g.scale.set(lane.cell * 4.2, lane.cell * 4.2, 1);
        g.rotation.copy(lane.mesh.rotation);
        g.position.copy(lane.mesh.localToWorld(new THREE.Vector3(px, py, pz + 0.02)));
        (g.material as THREE.MeshBasicMaterial).opacity = 0.9;

        if (lane.cursor >= lane.n) {
          lane.mode = 'done';
          g.visible = false;
          this.paint(lane);
        }
        continue;`,
`        lane.acc += dt;
        if (lane.acc >= lane.speed && lane.cursor < lane.n) {
          lane.acc = 0;
          // the cube that was green is the one that now disintegrates
          if (lane.mark >= 0 && lane.mark !== lane.answer) lane.alive[lane.mark] = 0;
          lane.mark = lane.cursor;
          lane.cursor += 1;
          this.paint(lane);
          if (lane.cursor % 8 === 0) this.spawnDust(lane, 0);
        }
        // no probe mesh: the scanned cube is the marker
        g.visible = false;

        if (lane.cursor >= lane.n) {
          if (lane.mark >= 0 && lane.mark !== lane.answer) lane.alive[lane.mark] = 0;
          lane.mark = -1;
          lane.mode = 'done';
          this.paint(lane);
        }
        continue;`);

// ---- paint: green marks, and the quantum sweep leaves green behind it
a=a.replace(`      const gx = i % lane.dims[0];
      if (isAnswer) {
        col.setRGB(1, 1, 1).multiplyScalar(2.6);
      } else if (front >= 0 && Math.abs(gx + 0.5 - front) < 1.15) {
        col.setRGB(1, 1, 1).multiplyScalar(3.2);
      } else if (!on) {`,
`      const gx = i % lane.dims[0];
      const scanned = front >= 0 && gx + 0.5 < front;
      if (isAnswer) {
        col.setRGB(1, 1, 1).multiplyScalar(2.6);
      } else if (i === lane.mark) {
        // the cube being tested, in emerald, before it goes
        col.setRGB(0.28, 1.0, 0.24).multiplyScalar(2.6);
      } else if (scanned) {
        // already swept in the quantum pass: it stays lit until the collapse
        col.setRGB(0.28, 1.0, 0.24).multiplyScalar(1.5);
      } else if (!on) {`);

// thin sweep front, not a wall
a=a.replace("      (g.material as THREE.MeshBasicMaterial).opacity = 0.2 + Math.sin(elapsed * 26) * 0.06;",
            "      (g.material as THREE.MeshBasicMaterial).opacity = 0.85;");
a=a.replace("      g.scale.set(lane.dims[2] * lane.gap * 1.2, lane.dims[1] * lane.gap * 1.2, 1);",
            "      g.scale.set(lane.dims[2] * lane.gap * 1.05, lane.dims[1] * lane.gap * 1.05, 1);");
fs.writeFileSync('src/stations/AnswerSpace.ts',a);
console.log('answer ok');

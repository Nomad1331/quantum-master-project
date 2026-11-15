const fs=require('fs');
let a=fs.readFileSync('src/stations/AnswerSpace.ts','utf8');

// per-lane throttle so exactly one cube dies per frame at most
a=a.replace("  cursor: number;","  cursor: number;\n  acc: number;");
a=a.replace("        cursor: 0,\n        step: 0,","        cursor: 0,\n        acc: 0,\n        step: 0,");
a=a.replace("      l.cursor = 0;\n      l.t = 0;","      l.cursor = 0;\n      l.acc = 0;\n      l.t = 0;");
a=a.replace("      r.cursor = 0;\n      r.t = 0;","      r.cursor = 0;\n      r.acc = 0;\n      r.t = 0;");

// classical: one cube at a time, one per frame at most
a=a.replace(`        const seen = Math.min(lane.n, Math.floor(lane.t / lane.speed));
        if (seen > lane.cursor) {
          for (let i = lane.cursor; i < seen; i++) if (i !== lane.answer) lane.alive[i] = 0;
          lane.cursor = seen;
          this.paint(lane);
          if (seen % 24 === 0) this.spawnDust(lane, 0);
        }`,
`        // exactly one cube per frame: the eye must see single cubes dying, not
        // a slab dissolving. The interval only sets how often a frame qualifies.
        lane.acc += dt;
        if (lane.acc >= lane.speed && lane.cursor < lane.n) {
          lane.acc = 0;
          if (lane.cursor !== lane.answer) lane.alive[lane.cursor] = 0;
          lane.cursor += 1;
          this.paint(lane);
          if (lane.cursor % 8 === 0) this.spawnDust(lane, 0);
        }`);
a=a.replace("      l.speed = 1 / 190; // cubes per second: slow enough to feel the grind","      l.speed = 1 / 90; // one cube per frame at most; ~1.5 min to walk 4,096");
a=a.replace("      l.speed = 1 / 4096;","      l.speed = 0.001;");

// quantum: the sheet is a thin bar and the cubes it reaches light up
a=a.replace(`      // quantum: one wide sheet sweeps the whole volume, one pass
      const k = Math.min(1, lane.t / 0.62);
      g.visible = true;
      g.scale.set(lane.dims[2] * lane.gap * 1.25, lane.dims[1] * lane.gap * 1.25, 1);
      g.position.set(lane.x + half * (1 - 2 * k), 0, 0);
      g.rotation.set(0, Math.PI / 2, 0);
      (g.material as THREE.MeshBasicMaterial).opacity = 0.42 + Math.sin(elapsed * 26) * 0.1;

      if (k >= 1) {`,
`      // quantum: one pass. The bar is thin; what the audience sees is the line
      // of cubes it lights as it crosses them, not a wall of glass.
      const k = Math.min(1, lane.t / 1.15);
      g.visible = true;
      g.scale.set(lane.dims[2] * lane.gap * 1.2, lane.dims[1] * lane.gap * 1.2, 1);
      g.position.set(lane.x + half * (1 - 2 * k), 0, 0);
      g.rotation.set(0, Math.PI / 2, 0);
      (g.material as THREE.MeshBasicMaterial).opacity = 0.2 + Math.sin(elapsed * 26) * 0.06;

      if (k >= 1) {`);
a=a.replace("      this.paint(lane, 0.5 * (0.5 + Math.sin(elapsed * 30) * 0.5));",
            "      this.paint(lane, 0, k * lane.dims[0]);");

// dispose the fill
a=a.replace("    (this.highlight.material as THREE.Material).dispose();",
            "    (this.highlight.material as THREE.Material).dispose();\n    this.highlightFill.geometry.dispose();\n    (this.highlightFill.material as THREE.Material).dispose();");
fs.writeFileSync('src/stations/AnswerSpace.ts',a);
console.log('a2');

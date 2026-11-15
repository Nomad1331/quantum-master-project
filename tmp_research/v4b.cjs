const fs=require('fs');
let a=fs.readFileSync('src/stations/AnswerSpace.ts','utf8');
// no wall at all: the green cubes are the wavefront
a=a.replace(`      const k = Math.min(1, lane.t / 1.15);
      g.visible = true;
      g.scale.set(lane.dims[2] * lane.gap * 1.05, lane.dims[1] * lane.gap * 1.05, 1);
      g.position.set(lane.x + half * (1 - 2 * k), 0, 0);
      g.rotation.set(0, Math.PI / 2, 0);
      (g.material as THREE.MeshBasicMaterial).opacity = 0.85;`,
`      const k = Math.min(1, lane.t / 1.15);
      g.visible = false;`);
void half;
a=a.replace("      const half = (lane.dims[0] * lane.gap) / 2;","      const half = (lane.dims[0] * lane.gap) / 2;\n      void half;");
fs.writeFileSync('src/stations/AnswerSpace.ts',a);

// ---- OneQubit: the coin follows the actual state, not the button
let o=fs.readFileSync('src/stations/OneQubit.ts','utf8');

o=o.replace(`  private rotate(axis: THREE.Vector3, angle: number) {
    this.from.copy(this.dir);
    this.qAll.setFromAxisAngle(axis.clone().normalize(), angle);
    this.qNow.identity();
    this.tween = 0;
  }`,
`  /** A gate is a rotation; the coin has to agree with where the vector lands. */
  private gate(axis: THREE.Vector3, angle: number) {
    const q = new THREE.Quaternion().setFromAxisAngle(axis.clone().normalize(), angle);
    const target = this.dir.clone().applyQuaternion(q).normalize();
    this.from.copy(this.dir);
    this.qAll.copy(q);
    this.qNow.identity();
    this.tween = 0;
    this.syncCoin(target);
  }

  /**
   * The coin is only a picture of the state: it spins while the qubit is in
   * superposition, and lies flat when the vector is on a pole. Z therefore
   * never lands the coin, and a second H does.
   */
  private syncCoin(target: THREE.Vector3) {
    if (Math.abs(target.y) > 0.995) {
      const face = target.y < 0 ? 1 : 0;
      this.outcome = face;
      this.flipping = false;
      this.flipT = 0;
      const turns = Math.round((this.coinSpin - face * Math.PI) / (2 * Math.PI));
      this.coinSpinTo = turns * 2 * Math.PI + face * Math.PI;
    } else {
      if (!this.flipping) this.flipT = 0;
      this.flipping = true;
    }
  }`);

o=o.replace("    if (id === 'h') {\n      this.rotate(new THREE.Vector3(1, 1, 0), Math.PI);\n      // H is the superposition gate, so the coin starts tumbling with it\n      this.flipping = true;\n      this.flipT = 0;\n      return;\n    }",
            "    if (id === 'h') {\n      this.gate(new THREE.Vector3(1, 1, 0), Math.PI);\n      return;\n    }");
o=o.replace("    if (id === 'x') {\n      this.rotate(new THREE.Vector3(1, 0, 0), Math.PI);\n      // a bit flip is a half turn: the coin shows the other face\n      this.flipping = false;\n      this.coinSpinTo += Math.PI;\n      this.outcome = this.outcome ? 0 : 1;\n      return;\n    }",
            "    if (id === 'x') {\n      this.gate(new THREE.Vector3(1, 0, 0), Math.PI);\n      return;\n    }");
o=o.replace("    if (id === 'z') {\n      this.rotate(new THREE.Vector3(0, 1, 0), Math.PI);\n      // phase only: a full turn, so the same face comes back\n      this.flipping = false;\n      this.coinSpinTo += 2 * Math.PI;\n      return;\n    }",
            "    if (id === 'z') {\n      this.gate(new THREE.Vector3(0, 1, 0), Math.PI);\n      return;\n    }");

// keep the coin settled on the table when it is not tumbling
o=o.replace(`    } else {
      // ease onto the face instead of snapping to it
      this.coinSpin += (this.coinSpinTo - this.coinSpin) * Math.min(1, dt * 7.5);
    }`,
`    } else {
      // ease onto the face instead of snapping to it
      this.coinSpin += (this.coinSpinTo - this.coinSpin) * Math.min(1, dt * 7.5);
      this.coinLift += (0 - this.coinLift) * Math.min(1, dt * 6);
    }`);
fs.writeFileSync('src/stations/OneQubit.ts',o);
console.log('coin ok');

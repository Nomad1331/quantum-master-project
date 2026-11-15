import * as THREE from 'three';
import type { Engine } from '../engine/Engine';
import type { CamTarget, PointerInfo, Station, StationView } from '../engine/types';
import { clamp } from '../engine/pick';

const R = 2.05;
const UP = new THREE.Vector3(0, 1, 0);

/** An engraved brass coin face: a ring, a big ket digit, and the word under it. */
function coinFace(digit: string, sub: string): THREE.CanvasTexture {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d')!;

  const grad = g.createRadialGradient(s * 0.38, s * 0.32, s * 0.05, s / 2, s / 2, s * 0.62);
  grad.addColorStop(0, '#f3d79a');
  grad.addColorStop(0.55, '#c99a4e');
  grad.addColorStop(1, '#8a6428');
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);

  // knurled rim
  g.strokeStyle = 'rgba(70,46,12,0.75)';
  g.lineWidth = 7;
  g.beginPath();
  g.arc(s / 2, s / 2, s * 0.455, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(255,232,180,0.35)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(s / 2, s / 2, s * 0.425, 0, Math.PI * 2);
  g.stroke();

  // engraved digit
  g.save();
  g.translate(s / 2, s / 2);
  g.rotate(Math.PI / 2);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '700 300px "IBM Plex Sans", "Segoe UI", sans-serif';
  g.fillStyle = 'rgba(52,32,6,0.92)';
  g.fillText(digit, 0, 0);
  g.fillStyle = 'rgba(255,240,205,0.3)';
  g.fillText(digit, 3, 4);
  g.restore();
  void sub;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Beat 02 — one qubit.
 *
 * |0> is world +Y, |1> is world -Y, so the sphere reads upright on screen.
 * Gates are literal rotations of the state vector: X about world X, Z about
 * world Y, H about (X+Y)/sqrt2 — each by pi, which is what those gates are.
 *
 * The coin is the physicist's version of the same thing: tossed it tumbles end
 * over end through every angle, and catching it forces one face. Landing on a
 * face is measurement; the sphere is what the tumbling state actually is.
 */
export class OneQubit implements Station {
  readonly id = 'one-qubit';
  readonly group = new THREE.Group();
  cam: CamTarget = {
    pos: [0.15, 1.45, 11.6],
    look: [0, 0.2, 0],
    fov: 32,
    bias: 0.16,
  };

  private dir = new THREE.Vector3(0, 1, 0);
  private from = new THREE.Vector3(0, 1, 0);
  private qAll = new THREE.Quaternion();
  private qNow = new THREE.Quaternion();
  private tween = 1;
  private qId = new THREE.Quaternion();

  private arrow = new THREE.Group();
  private phaseArm: THREE.Line;
  private dropArm: THREE.Line;
  private tipDot: THREE.Mesh;
  private drag = false;

  // coin
  private coin = new THREE.Group();
  private coinSpin = 0;
  private coinSpinTo = 0;
  private coinLift = 0;
  private flipping = false;
  private flipT = 0;
  private outcome = 0;
  private heads = 0;
  private tails = 0;
  private coinFaceMat: THREE.MeshPhysicalMaterial[] = [];
  private engine: Engine;

  constructor(engine: Engine) {
    this.engine = engine;
    const mat = engine.mat;

    // ---------------------------------------------------------------- globe
    const pushCircle = (angle: number, segs = 96) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= segs; i++) {
        const t = (i / segs) * Math.PI * 2;
        const v = new THREE.Vector3(Math.cos(t) * Math.sin(angle), Math.cos(angle), Math.sin(t) * Math.sin(angle));
        pts.push(v.multiplyScalar(R));
      }
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      this.group.add(new THREE.Line(g, mat.wireDim));
    };
    for (let i = 1; i <= 5; i++) pushCircle((i / 6) * Math.PI);

    const longPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const t = (i / 96) * Math.PI * 2;
      longPts.push(new THREE.Vector3(Math.sin(t) * R, Math.cos(t) * R, 0));
    }
    for (let i = 0; i < 6; i++) {
      const g = new THREE.BufferGeometry().setFromPoints(longPts);
      const line = new THREE.Line(g, mat.wireDim);
      line.rotation.y = (i / 6) * Math.PI;
      this.group.add(line);
    }

    // ---------------------------------------------------------------- equator
    const eq: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const t = (i / 128) * Math.PI * 2;
      eq.push(new THREE.Vector3(Math.cos(t) * R, 0, Math.sin(t) * R));
    }
    this.group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(eq), mat.wire));
    this.group.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, -R * 1.03, 0),
          new THREE.Vector3(0, R * 1.03, 0),
        ]),
        mat.wireDim,
      ),
    );

    // ---------------------------------------------------------------- state vector
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 1, 10),
      new THREE.MeshBasicMaterial({ color: 0x3fe4ff, toneMapped: false }),
    );
    shaft.position.y = 0.5;
    const head = new THREE.Mesh(
      new THREE.ConeGeometry(0.1, 0.28, 16),
      new THREE.MeshBasicMaterial({ color: 0x9df4ff, toneMapped: false }),
    );
    head.position.y = 1.0;
    this.arrow.add(shaft, head);
    this.arrow.scale.set(1, R - 0.32, 1);
    this.group.add(this.arrow);

    this.tipDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
    );
    this.group.add(this.tipDot);

    const mkLine = (color: number, opacity: number) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
      const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
      this.group.add(l);
      return l;
    };
    this.phaseArm = mkLine(0x3fe4ff, 0.55);
    this.dropArm = mkLine(0xffffff, 0.22);

    // ---------------------------------------------------------------- the coin
    const face0 = new THREE.MeshPhysicalMaterial({
      map: coinFace('0', 'HEADS'),
      metalness: 0.92,
      roughness: 0.3,
      envMapIntensity: 1.5,
    });
    const face1 = new THREE.MeshPhysicalMaterial({
      map: coinFace('1', 'TAILS'),
      metalness: 0.92,
      roughness: 0.3,
      envMapIntensity: 1.5,
    });
    const edge = new THREE.MeshPhysicalMaterial({
      color: 0xb98c42,
      metalness: 1,
      roughness: 0.34,
      envMapIntensity: 1.2,
    });
    this.coinFaceMat = [face0, face1, edge];

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.72, 0.07, 72, 1),
      [edge, face0, face1],
    );
    // face the camera, then tumble about world X — end over end, so both faces
    // pass through view exactly as a tossed coin does
    disc.rotation.x = Math.PI / 2;
    this.coin.add(disc);
    this.coin.position.set(-3.45, -0.5, 0.5);
    this.group.add(this.coin);

    this.refresh(0);
  }

  // ------------------------------------------------------------------ vector
  private refresh(dt: number) {
    if (this.tween < 1) {
      this.tween = Math.min(1, this.tween + dt / 0.55);
      const k = this.tween < 0.5 ? 2 * this.tween * this.tween : 1 - Math.pow(-2 * this.tween + 2, 2) / 2;
      this.qNow.slerpQuaternions(this.qId, this.qAll, k);
      this.dir.copy(this.from).applyQuaternion(this.qNow).normalize();
    }

    const q = new THREE.Quaternion().setFromUnitVectors(UP, this.dir);
    this.arrow.quaternion.copy(q);
    this.tipDot.position.copy(this.dir).multiplyScalar(R);

    const proj = new THREE.Vector3(this.dir.x, 0, this.dir.z);
    if (proj.lengthSq() < 1e-6) proj.set(1, 0, 0);
    proj.normalize().multiplyScalar(R);
    const pa = this.phaseArm.geometry.getAttribute('position') as THREE.BufferAttribute;
    pa.setXYZ(0, 0, 0, 0);
    pa.setXYZ(1, proj.x, 0, proj.z);
    pa.needsUpdate = true;

    const da = this.dropArm.geometry.getAttribute('position') as THREE.BufferAttribute;
    const tip = this.dir.clone().multiplyScalar(R);
    da.setXYZ(0, tip.x, tip.y, tip.z);
    da.setXYZ(1, proj.x, 0, proj.z);
    da.needsUpdate = true;
  }

  /** A gate is a rotation; the coin has to agree with where the vector lands. */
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
   * superposition and lies flat when the vector is on a pole. So Z never lands
   * it, and a second H does.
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
  }

  private snapTo(v: THREE.Vector3) {
    this.from.copy(this.dir);
    this.qAll.setFromUnitVectors(this.dir.clone().normalize(), v.clone().normalize());
    this.qNow.identity();
    this.tween = 0;
  }

  reset() {
    this.dir.set(0, 1, 0);
    this.from.copy(this.dir);
    this.qNow.identity();
    this.tween = 1;
    this.flipping = false;
    this.flipT = 0;
    this.coinSpin = 0;
    this.coinLift = 0;
    this.heads = 0;
    this.tails = 0;
    this.refresh(0);
  }

  action(id: string) {
    if (id === 'flip') {
      // in the air it keeps turning: that is the superposition, and it does not
      // end on its own. Only the catch forces a face.
      this.flipping = true;
      this.flipT = 0;
      this.outcome = Math.random() < 0.5 ? 1 : 0;
      this.snapTo(new THREE.Vector3(1, 0, 0));
      return;
    }
    if (id === 'measure') {
      this.outcome = Math.random() < 0.5 ? 1 : 0;
      this.heads += this.outcome ? 0 : 1;
      this.tails += this.outcome ? 1 : 0;
      this.flipping = false;
      this.flipT = 0;
      this.coinLift = 0;
      // land on the nearest angle that puts a face square to the camera
      const face = this.outcome * Math.PI;
      const turns = Math.round((this.coinSpin - face) / (2 * Math.PI));
      this.coinSpinTo = turns * 2 * Math.PI + face;
      this.snapTo(new THREE.Vector3(0, this.outcome ? -1 : 1, 0));
      return;
    }
    if (id === 'h') {
      this.gate(new THREE.Vector3(1, 1, 0), Math.PI);
      return;
    }
    if (id === 'x') {
      this.gate(new THREE.Vector3(1, 0, 0), Math.PI);
      return;
    }
    if (id === 'z') {
      this.gate(new THREE.Vector3(0, 1, 0), Math.PI);
      return;
    }
    if (id === 'reset') this.reset();
  }

  pointerDown(p: PointerInfo): boolean {
    // only a press on the globe grabs the vector — everything else is the
    // camera's, so the presenter can always orbit the sphere
    const ray = new THREE.Raycaster();
    ray.setFromCamera(p.ndc, this.engine.camera);
    const sphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), R * 1.15);
    if (!ray.ray.intersectSphere(sphere, new THREE.Vector3())) return false;
    this.drag = true;
    this.lastX = p.clientX;
    this.lastY = p.clientY;
    return true;
  }

  pointerMove(p: PointerInfo) {
    if (!this.drag) return;
    const theta = Math.acos(clamp(this.dir.y, -1, 1));
    const phi = Math.atan2(this.dir.z, this.dir.x);
    const nd = clamp(theta - (p.clientY - this.lastY) * 0.007, 0.002, Math.PI - 0.002);
    const np = phi + (p.clientX - this.lastX) * 0.009;
    this.lastX = p.clientX;
    this.lastY = p.clientY;
    this.dir.set(Math.sin(nd) * Math.cos(np), Math.cos(nd), Math.sin(nd) * Math.sin(np));
    this.tween = 1;
    this.qNow.identity();
    this.refresh(0);
  }

  private lastX = 0;
  private lastY = 0;

  pointerUp() {
    this.drag = false;
  }

  update(_elapsed: number, dt: number) {
    if (this.flipping) {
      this.flipT += dt;
      const rise = Math.min(1, this.flipT / 0.34);
      this.coinLift = 1.35 * (1 - Math.pow(1 - rise, 2)) + Math.sin(this.flipT * 1.6) * 0.07;
      this.coinSpin += dt * 15.5;
    } else {
      // ease onto the face instead of snapping to it
      this.coinSpin += (this.coinSpinTo - this.coinSpin) * Math.min(1, dt * 7.5);
      this.coinLift += (0 - this.coinLift) * Math.min(1, dt * 6);
    }
    this.coin.position.y = -0.5 + this.coinLift;
    const disc = this.coin.children[0];
    disc.rotation.x = Math.PI / 2 + this.coinSpin;

    this.refresh(dt);
  }

  view(): StationView {
    const theta = Math.acos(clamp(this.dir.y, -1, 1));
    const phi = Math.atan2(this.dir.z, this.dir.x);
    const p0 = Math.cos(theta / 2) ** 2;
    const p1 = Math.sin(theta / 2) ** 2;
    const deg = (r: number) => `${((r * 180) / Math.PI).toFixed(1)}°`;
    const total = this.heads + this.tails;
    return {
      big: { value: `${(p0 * 100).toFixed(1)}%`, caption: 'probability of measuring |0⟩', tone: 'quantum' },
      status: this.flipping ? 'SUPERPOSITION · TUMBLING' : 'COLLAPSED',
      metrics: [
        { label: 'Polar angle', value: deg(theta) },
        { label: 'Phase angle', value: deg(phi) },
        { label: 'P(|0⟩)', value: p0.toFixed(4), tone: 'hi' },
        { label: 'P(|1⟩)', value: p1.toFixed(4) },
      ],
      panel: {
        title: `Coin · ${total} catches`,
        rows: [
          { k: 'heads |0⟩', v: String(this.heads) },
          { k: 'tails |1⟩', v: String(this.tails) },
          {
            k: 'split',
            v: total ? `${((this.heads / total) * 100).toFixed(0)} / ${((this.tails / total) * 100).toFixed(0)}` : '—',
            tone: 'hi',
          },
        ],
      },
      note:
        'Toss the coin and it tumbles through every angle at once — that is superposition. Catch it and one face is forced. Drag the arrow, or use the gates: X flips pole to pole, Z moves the equator, H takes a pole to the equator.',
      actions: [
        {
          id: 'flip',
          label: this.flipping ? 'In the air' : 'Toss the coin',
          kind: 'primary',
          kbd: 'Space',
        },
        { id: 'measure', label: 'Catch it', disabled: !this.flipping },
        { id: 'h', label: 'Hadamard', kbd: 'H' },
        { id: 'x', label: 'Bit flip', kbd: 'X' },
        { id: 'z', label: 'Phase', kbd: 'Z' },
      ],
    };
  }

  dispose() {
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.geometry.dispose();
        const mm = m.material as THREE.Material | THREE.Material[];
        if (Array.isArray(mm)) mm.forEach((x) => x.dispose());
        else if (mm && !Object.values(this.coinFaceMat).includes(mm as never)) mm.dispose();
      }
      const l = o as THREE.Line;
      if (l.isLine) {
        l.geometry.dispose();
        (l.material as THREE.Material).dispose();
      }
    });
    for (const m of this.coinFaceMat) {
      (m.map as THREE.Texture | null)?.dispose();
      m.dispose();
    }
  }
}

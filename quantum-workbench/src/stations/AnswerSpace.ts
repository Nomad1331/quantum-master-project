import * as THREE from 'three';
import type { Engine } from '../engine/Engine';
import type { CamTarget, PointerInfo, Station, StationView } from '../engine/types';
import { glowSprite, textSprite } from '../engine/pick';

/** 2^N cells laid out as a block, so each added bit doubles the volume. */
const DIMS: Record<number, [number, number, number]> = {
  4: [4, 2, 2],
  6: [4, 4, 4],
  8: [8, 8, 4],
  10: [16, 8, 8],
  12: [16, 16, 16],
};

const C_CLASSICAL = new THREE.Color(0xffb347);
const C_QUANTUM = new THREE.Color(0x46e6ff);
const DUST = 1600;

interface Lane {
  mesh: THREE.InstancedMesh;
  gate: THREE.Mesh;
  n: number;
  dims: [number, number, number];
  cell: number;
  gap: number;
  alive: Uint8Array;
  phase: 0 | 1;
  x: number;
  answer: number;
  // run state
  mode: 'idle' | 'running' | 'done';
  cursor: number;
  acc: number;
  mark: number;
  step: number;
  t: number;
  total: number;
  speed: number;
}

/**
 * Beat 01 — the answer space.
 *
 * Two volumes hold the same 2^N candidates. The left is interrogated by an amber
 * laser that makes N discrete passes, each one halving what can still be the
 * secret — one bit per query. The right is hit by a single cyan sheet that
 * resolves it in one pass. Hovering any cell prints its binary coordinate, so
 * the volume is a real address space and not a decorative cube.
 */
export class AnswerSpace implements Station {
  readonly id = 'answer-space';
  readonly group = new THREE.Group();
  cam: CamTarget = {
    pos: [0.2, 2.3, 11.9],
    look: [0, 0.25, 0],
    fov: 34,
    bias: 0.1,
  };

  private engine: Engine;
  private bits = 12;
  private secret = 0b110100110101;
  private left!: Lane;
  private right!: Lane;
  private geo = new THREE.BoxGeometry(1, 1, 1);
  private labels: THREE.Sprite[] = [];

  private hoverCell = -1;
  private hoverXY = { x: 0, y: 0 };
  private highlight: THREE.LineSegments;
  private highlightFill: THREE.Mesh;

  private dustPos = new Float32Array(DUST * 3);
  private dustVel = new Float32Array(DUST * 3);
  private dustLife = new Float32Array(DUST);
  private dustGeo = new THREE.BufferGeometry();
  private dustPts: THREE.Points;
  private dustCursor = 0;

  private packet: THREE.Sprite;

  constructor(engine: Engine) {
    this.engine = engine;

    const hg = new THREE.BoxGeometry(1, 1, 1);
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
    this.group.add(this.highlightFill);

    this.dustGeo.setAttribute('position', new THREE.BufferAttribute(this.dustPos, 3));
    this.dustGeo.setAttribute(
      'aAlpha',
      new THREE.BufferAttribute(new Float32Array(DUST), 1),
    );
    this.dustPts = new THREE.Points(
      this.dustGeo,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uColor: { value: new THREE.Color(0xffd7a0) } },
        vertexShader: `
          attribute float aAlpha;
          varying float vA;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = (0.7 + 1.3 * aAlpha) * (52.0 / max(1.0, -mv.z));
            gl_Position = projectionMatrix * mv;
            vA = aAlpha;
          }`,
        fragmentShader: `
          uniform vec3 uColor;
          varying float vA;
          void main() {
            vec2 d = gl_PointCoord - 0.5;
            if (dot(d, d) > 0.25) discard;
            gl_FragColor = vec4(uColor, vA * 0.9);
          }`,
      }),
    );
    this.dustPts.frustumCulled = false;
    this.group.add(this.dustPts);

    this.packet = glowSprite(0xffffff, 1.4, 0);
    this.group.add(this.packet);

    this.build();
  }

  // ------------------------------------------------------------------ build
  private get dims() {
    return DIMS[this.bits] ?? DIMS[12];
  }

  private build() {
    for (const l of this.labels) {
      this.group.remove(l);
      (l.material as THREE.SpriteMaterial).map?.dispose();
      (l.material as THREE.SpriteMaterial).dispose();
    }
    this.labels = [];
    for (const lane of [this.left, this.right]) {
      if (!lane) continue;
      this.group.remove(lane.mesh, lane.gate);
      lane.mesh.dispose();
      (lane.mesh.material as THREE.Material).dispose();
      (lane.gate.material as THREE.Material).dispose();
      lane.gate.geometry.dispose();
    }

    const dims = this.dims;
    const n = 1 << this.bits;
    // three parts air to one part cell: a dense grid of adjacent cubes reads as
    // a solid slab at any projector distance, which is exactly what it is not
    const cell = Math.max(0.055, 0.078 * Math.pow(4096 / n, 0.16));
    const gap = cell / 0.34;
    const spanX = (((dims[0] - 1) * gap) / 2) * 1.12 + 0.5;

    const mk = (x: number, phase: 0 | 1): Lane => {
      const mesh = new THREE.InstancedMesh(
        this.geo,
        new THREE.MeshBasicMaterial({ toneMapped: false }),
        n,
      );
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
      mesh.frustumCulled = false;

      const gateMat = new THREE.MeshBasicMaterial({
        color: phase === 0 ? 0xffb347 : 0x39ff14,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      });
      const gate = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), gateMat);
      gate.visible = false;

      const lane: Lane = {
        mesh,
        gate,
        n,
        dims,
        cell,
        gap,
        alive: new Uint8Array(n).fill(1),
        phase,
        x,
        answer: this.secret,
        mode: 'idle',
        cursor: 0,
        acc: 0,
        mark: -1,
        step: 0,
        t: 0,
        total: 0,
        speed: 0.3,
      };
      mesh.position.x = x;
      mesh.rotation.set(0.09, -0.3, 0);
      mesh.updateMatrixWorld(true);
      this.group.add(mesh, gate);
      return lane;
    };

    this.left = mk(-spanX, 0);
    this.right = mk(spanX, 1);

    const labY = -(dims[1] * gap) / 2 - 0.3;
    const labZ = (dims[2] * gap) / 2 + 0.2;
    const ll = textSprite('CLASSICAL · N QUERIES', { color: '#ffb347', worldHeight: 0.19 });
    ll.position.set(-spanX, labY, labZ);
    this.group.add(ll);
    const lr = textSprite('QUANTUM · 1 QUERY', { color: '#46e6ff', worldHeight: 0.19 });
    lr.position.set(spanX, labY, labZ);
    this.group.add(lr);
    this.labels = [ll, lr];

    this.reset();
  }

  private cellPos(lane: Lane, i: number): [number, number, number] {
    const [dx, dy] = lane.dims;
    const gx = i % dx;
    const gy = Math.floor(i / dx) % dy;
    // z is flipped so index 0 is the front-bottom-left cube, not the far corner
    const gz = lane.dims[2] - 1 - (Math.floor(i / (dx * dy)) % lane.dims[2]);
    const o = (lane.dims[0] - 1) * lane.gap * 0.5;
    const oy = (lane.dims[1] - 1) * lane.gap * 0.5;
    const oz = (lane.dims[2] - 1) * lane.gap * 0.5;
    return [gx * lane.gap - o, gy * lane.gap - oy, gz * lane.gap - oz];
  }

  private paint(lane: Lane, flash = 0, front = -1) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const sc = new THREE.Vector3();
    const pos = new THREE.Vector3();
    const col = new THREE.Color();
    const base = lane.phase === 0 ? C_CLASSICAL : C_QUANTUM;
    for (let i = 0; i < lane.n; i++) {
      const [x, y, z] = this.cellPos(lane, i);
      const on = lane.alive[i];
      const isAnswer = lane.mode === 'done' && i === lane.answer;
      const s = on ? lane.cell * (isAnswer ? 1.8 : 1) : 0.0001;
      sc.set(s, s, s);
      pos.set(x, y, z);
      m.compose(pos, q, sc);
      lane.mesh.setMatrixAt(i, m);
      const gx = i % lane.dims[0];
      const scanned = front >= 0 && gx + 0.5 < front;
      if (isAnswer) {
        col.setRGB(1, 1, 1).multiplyScalar(2.6);
      } else if (i === lane.mark) {
        // the cube being tested, in emerald, before it goes
        col.setRGB(0.16, 1.0, 0.14).multiplyScalar(1.25);
      } else if (scanned) {
        // already swept in the quantum pass: it stays lit until the collapse
        col.setRGB(0.16, 1.0, 0.14).multiplyScalar(1.15);
      } else if (!on) {
        col.setRGB(0, 0, 0);
      } else {
        const shade = 0.3 + ((y + 2.2) / 4.4) * 0.34 + ((z + 2.2) / 4.4) * 0.3;
        col.copy(base).multiplyScalar((shade + flash) * 1.35);
      }
      lane.mesh.setColorAt(i, col);
    }
    lane.mesh.instanceMatrix.needsUpdate = true;
    if (lane.mesh.instanceColor) lane.mesh.instanceColor.needsUpdate = true;
  }

  private spawnDust(lane: Lane, xs: number) {
    const [dx, dy, dz] = lane.dims;
    for (let k = 0; k < 26; k++) {
      const i = this.dustCursor++ % DUST;
      const gx = Math.random() * dx * lane.gap - ((dx - 1) * lane.gap) / 2;
      const gy = Math.random() * dy * lane.gap - ((dy - 1) * lane.gap) / 2;
      const gz = Math.random() * dz * lane.gap - ((dz - 1) * lane.gap) / 2;
      this.dustPos[i * 3] = lane.x + gx;
      this.dustPos[i * 3 + 1] = gy;
      this.dustPos[i * 3 + 2] = gz;
      this.dustVel[i * 3] = (Math.random() - 0.5) * 1.6;
      this.dustVel[i * 3 + 1] = Math.random() * 1.4 - 0.1;
      this.dustVel[i * 3 + 2] = (Math.random() - 0.5) * 1.6;
      this.dustLife[i] = 0.75 + Math.random() * 0.5;
    }
    void xs;
  }

  // ------------------------------------------------------------------ state
  reset() {
    this.secret = 0;
    for (let k = 0; k < this.bits; k++) this.secret |= (Math.random() < 0.5 ? 1 : 0) << k;
    if (this.secret === 0) this.secret = 1;
    for (const lane of [this.left, this.right]) {
      if (!lane) continue;
      lane.alive.fill(1);
      lane.answer = this.secret;
      lane.mode = 'idle';
      lane.mark = -1;
      lane.step = 0;
      lane.t = 0;
      lane.gate.visible = false;
      (lane.gate.material as THREE.MeshBasicMaterial).opacity = 0;
      this.paint(lane);
    }
    this.hoverCell = -1;
    this.highlight.visible = false;
    this.highlightFill.visible = false;
    this.dustLife.fill(0);
    this.packet.material.opacity = 0;
  }

  action(id: string) {
    if (id.startsWith('n:')) {
      this.bits = Number(id.slice(2));
      this.build();
      return;
    }
    if (id === 'run-classical') {
      const l = this.left;
      l.alive.fill(1);
      l.mode = 'running';
      l.cursor = 0;
      l.acc = 0;
      l.mark = -1;
      l.t = 0;
      l.total = l.n;
      l.speed = 1 / 90; // one cube per frame at most; ~1.5 min to walk 4,096
      this.paint(l);
      return;
    }
    if (id === 'fast') {
      const l = this.left;
      l.alive.fill(1);
      l.mode = 'running';
      l.cursor = 0;
      l.t = 0;
      l.total = l.n;
      l.speed = 0.001;
      this.paint(l);
      return;
    }
    if (id === 'reveal') {
      const l = this.left;
      l.mode = 'running';
      l.cursor = l.n;
      l.t = 0;
      l.total = l.n;
      l.speed = 1 / 4096;
      for (let i = 0; i < l.n; i++) l.alive[i] = i === l.answer ? 1 : 0;
      this.paint(l);
      l.mode = 'done';
      return;
    }
    if (id === 'run-quantum') {
      const r = this.right;
      r.alive.fill(1);
      r.mode = 'running';
      r.cursor = 0;
      r.acc = 0;
      r.mark = -1;
      r.t = 0;
      r.total = 1;
      r.speed = 0.9;
      this.paint(r);
      return;
    }
    if (id === 'reset') this.reset();
  }

  // ------------------------------------------------------------------ pointer
  pointerMove(p: PointerInfo) {
    this.hoverXY = { x: p.clientX, y: p.clientY };
    const c = this.engine.camera;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(p.ndc, c);
    let found = false;
    for (const lane of [this.left, this.right] as Lane[]) {
      const box = new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(lane.x, 0, 0),
        new THREE.Vector3(
          lane.dims[0] * lane.gap,
          lane.dims[1] * lane.gap,
          lane.dims[2] * lane.gap,
        ),
      );
      const hit = ray.ray.intersectBox(box, new THREE.Vector3());
      if (!hit) continue;
      // world → the block's own space, so the mapping survives its rotation
      const local = lane.mesh.worldToLocal(hit.clone());
      const [dx, dy] = lane.dims;
      const gx = Math.round(local.x / lane.gap + (dx - 1) / 2);
      const gy = Math.round(local.y / lane.gap + (dy - 1) / 2);
      const gzSpace = Math.round(local.z / lane.gap + (lane.dims[2] - 1) / 2);
      if (gx < 0 || gy < 0 || gzSpace < 0 || gx >= dx || gy >= dy || gzSpace >= lane.dims[2]) continue;
      // cellPos flips z so index 0 is the near corner; undo that here or the
      // highlight lands on the cube at the far end
      const gz = lane.dims[2] - 1 - gzSpace;
      const idx = gx + gy * dx + gz * dx * dy;
      if (idx >= lane.n) continue;
      // a destroyed cube is not a thing any more: it cannot be pointed at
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
      break;
    }
    if (!found) {
      this.highlight.visible = false;
      this.highlightFill.visible = false;
      this.hoverCell = -1;
    }
  }

  click(p: PointerInfo) {
    void p;
  }

  // ------------------------------------------------------------------ update
  update(elapsed: number, dt: number) {
    for (const lane of [this.left, this.right] as Lane[]) {
      if (lane.mode !== 'running') continue;
      lane.t += dt;
      const g = lane.gate;

      if (lane.phase === 0) {
        // classical: one cube at a time, from 0000 0000 0000 upward. The probe
        // walks the volume and everything it tests and rejects is destroyed.
        // exactly one cube per frame: the eye must see single cubes dying, not
        // a slab dissolving. The interval only sets how often a frame qualifies.
        lane.acc += dt;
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
        continue;
      }

      // quantum: one pass. The bar is thin; what the audience sees is the line
      // of cubes it lights as it crosses them, not a wall of glass.
      const k = Math.min(1, lane.t / 1.15);
      // no wall: the green cubes are the wavefront
      g.visible = false;

      if (k >= 1) {
        for (let i = 0; i < lane.n; i++) lane.alive[i] = i === lane.answer ? 1 : 0;
        this.spawnDust(lane, 0);
        this.spawnDust(lane, 0);
        this.spawnDust(lane, 0);
        lane.mode = 'done';
        lane.gate.visible = false;
        this.paint(lane);
        continue;
      }
      this.paint(lane, 0, k * lane.dims[0]);
    }

    // answer glow
    for (const lane of [this.left, this.right] as Lane[]) {
      if (lane.mode !== 'done') continue;
      const [ax, ay, az] = this.cellPos(lane, lane.answer);
      this.packet.position.set(lane.x + ax, ay, az);
      (this.packet.material as THREE.SpriteMaterial).opacity = lane.phase === 1 ? 0.5 : 0.22;
      this.packet.scale.setScalar(1.3 + Math.sin(elapsed * 2.6) * 0.16);
      break;
    }
    if (this.left.mode !== 'done' && this.right.mode !== 'done') {
      (this.packet.material as THREE.SpriteMaterial).opacity = 0;
    }

    // dust
    const alpha = this.dustGeo.getAttribute('aAlpha') as THREE.BufferAttribute;
    for (let i = 0; i < DUST; i++) {
      if (this.dustLife[i] <= 0) {
        if (alpha.getX(i) !== 0) alpha.setX(i, 0);
        continue;
      }
      this.dustLife[i] -= dt;
      this.dustPos[i * 3] += this.dustVel[i * 3] * dt;
      this.dustPos[i * 3 + 1] += this.dustVel[i * 3 + 1] * dt;
      this.dustPos[i * 3 + 2] += this.dustVel[i * 3 + 2] * dt;
      this.dustVel[i * 3 + 1] -= dt * 0.6;
      alpha.setX(i, Math.max(0, this.dustLife[i]));
    }
    (this.dustGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    alpha.needsUpdate = true;
  }

  // ------------------------------------------------------------------ view
  view(): StationView {
    const n = 1 << this.bits;
    const bin = (v: number) => v.toString(2).padStart(this.bits, '0').replace(/(.{4})(?=.)/g, '$1 ');
    const q = this.right.mode === 'done';
    const c = this.left.mode === 'done';
    return {
      big: q
        ? { value: '1', caption: `1 query · ${bin(this.secret)}`, tone: 'quantum' }
        : { value: n.toLocaleString('en-US'), caption: 'candidates · 2^N', tone: 'quantum' },
      status: this.right.mode === 'running' ? 'COLLAPSING' : this.left.mode === 'running' ? 'SCANNING' : 'ARMED',
      selector: {
        label: 'Secret length',
        items: [4, 6, 8, 10, 12].map((b) => ({
          id: `n:${b}`,
          label: `${b} bit`,
          sub: `${(1 << b).toLocaleString('en-US')}`,
          active: b === this.bits,
        })),
      },
      metrics: [
        { label: 'Classical queries', value: `${this.bits}`, tone: c ? 'dim' : undefined },
        { label: 'Quantum queries', value: '1', tone: 'hi' },
        { label: 'Answer space', value: n.toLocaleString('en-US') },
      ],
      note: 'Hover any cell to read its binary coordinate. 2^N secrets, N classical queries, 1 quantum query.',
      tooltip:
        this.hoverCell >= 0
          ? { text: `[ ${bin(this.hoverCell)} ]`, x: this.hoverXY.x, y: this.hoverXY.y }
          : null,
      actions: [
        { id: 'run-classical', label: 'Run classical', kbd: 'Space', disabled: this.left.mode === 'running' },
        { id: 'fast', label: 'Fast forward', disabled: this.left.mode === 'running' },
        { id: 'run-quantum', label: 'Run quantum', kind: 'primary', disabled: this.right.mode === 'running' },
      ],
    };
  }

  dispose() {
    this.geo.dispose();
    for (const lane of [this.left, this.right] as Lane[]) {
      if (!lane) continue;
      lane.mesh.dispose();
      (lane.mesh.material as THREE.Material).dispose();
      (lane.gate.material as THREE.Material).dispose();
      lane.gate.geometry.dispose();
    }
    this.dustGeo.dispose();
    (this.dustPts.material as THREE.Material).dispose();
    (this.highlight.material as THREE.Material).dispose();
    this.highlightFill.geometry.dispose();
    (this.highlightFill.material as THREE.Material).dispose();
    this.highlight.geometry.dispose();
    (this.packet.material as THREE.Material).dispose();
    for (const l of this.labels) (l.material as THREE.SpriteMaterial).dispose();
  }
}

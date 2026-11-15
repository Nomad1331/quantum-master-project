import * as THREE from 'three';
import type { Engine } from '../engine/Engine';
import type { CamTarget, Station, StationView } from '../engine/types';
import { textSprite } from '../engine/pick';

/** measured on Eagle r3, 1,024 shots per tier — Table I / scorecard */
const TIERS = [
  { n: 4, phys: 5, ok: 1006, fid: 98.2 },
  { n: 6, phys: 7, ok: 937, fid: 91.5 },
  { n: 8, phys: 9, ok: 841, fid: 82.1 },
  { n: 10, phys: 11, ok: 731, fid: 71.4 },
  { n: 12, phys: 13, ok: 607, fid: 59.3 },
];

const SHOTS = 1024;
const SIDE = 32;

/**
 * Beat 05 — the cliff.
 *
 * One dot is one shot. 1,024 of them, arranged as the measurement distribution.
 * Raise the register size and the shots that missed the ground truth peel off
 * the plane and drift away: the fidelity numbers are the measured ones.
 */
export class Cliff implements Station {
  readonly id = 'cliff';
  readonly group = new THREE.Group();
  cam: CamTarget = {
    pos: [0.6, 5.6, 9.6],
    look: [0, 0.12, 0],
    fov: 34,
    bias: 0.1,
  };

  private mesh: THREE.InstancedMesh;
  private tether: THREE.LineSegments;
  private tetherPos: Float32Array;
  private tier = 4;
  private mode: 'ideal' | 'real' = 'real';
  private off = new Float32Array(SHOTS);
  private target = new Float32Array(SHOTS);
  private order: number[] = [];
  private pos: THREE.Vector3[] = [];
  private sphere = new THREE.SphereGeometry(0.032, 8, 6);
  private labels: THREE.Sprite[] = [];

  constructor(engine: Engine) {
    // deterministic order: dots that fail at a low tier keep failing at a higher one
    for (let i = 0; i < SHOTS; i++) this.order.push(i);
    this.order.sort((a, b) => {
      const h = (x: number) => ((x * 2654435761) % 4294967296) / 4294967296;
      return h(a) - h(b);
    });

    const gap = 5.2 / SIDE;
    for (let i = 0; i < SHOTS; i++) {
      const x = (i % SIDE) - (SIDE - 1) / 2;
      const z = Math.floor(i / SIDE) - (SIDE - 1) / 2;
      this.pos.push(new THREE.Vector3(x * gap, 0, z * gap));
    }

    this.mesh = new THREE.InstancedMesh(
      this.sphere,
      new THREE.MeshBasicMaterial({ toneMapped: false }),
      SHOTS,
    );
    this.mesh.frustumCulled = false;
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
    this.group.add(this.tether);

    const l1 = textSprite('ONE DOT = ONE SHOT · 1,024 SHOTS', {
      color: '#7e8899',
      worldHeight: 0.19,
    });
    l1.position.set(0, -0.34, 3.5);
    this.group.add(l1);
    this.labels = [l1];

    void engine;
    this.setTier(12);
    for (let i = 0; i < SHOTS; i++) this.off[i] = this.target[i];
    this.paint(0);
  }

  private setTier(n: number) {
    this.tier = n;
    const t = TIERS.find((x) => x.n === n) ?? TIERS[4];
    const wrong = this.mode === 'ideal' ? 0 : SHOTS - t.ok;
    this.target.fill(0);
    for (let k = 0; k < wrong; k++) this.target[this.order[k]] = 1;
  }

  action(id: string) {
    if (id.startsWith('tier:')) this.setTier(Number(id.slice(5)));
    if (id === 'mode:ideal') {
      this.mode = 'ideal';
      this.setTier(this.tier);
    }
    if (id === 'mode:real') {
      this.mode = 'real';
      this.setTier(this.tier);
    }
  }

  reset() {
    this.setTier(12);
  }

  private paint(dt: number) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const sc = new THREE.Vector3(1, 1, 1);
    const col = new THREE.Color();
    const k = dt > 0 ? Math.min(1, dt * 3.2) : 1;
    let draw = 0;
    for (let i = 0; i < SHOTS; i++) {
      this.off[i] += (this.target[i] - this.off[i]) * k;
      const o = this.off[i];
      const p = this.pos[i];
      m.compose(
        new THREE.Vector3(p.x, p.y + o * (0.9 + (i % 7) * 0.16), p.z + o * 0.18),
        q,
        sc,
      );
      this.mesh.setMatrixAt(i, m);

      if (o > 0.02) {
        const j = draw * 3;
        this.tetherPos[j] = p.x;
        this.tetherPos[j + 1] = p.y;
        this.tetherPos[j + 2] = p.z;
        this.tetherPos[j + 3] = p.x;
        this.tetherPos[j + 4] = p.y + o * (0.9 + (i % 7) * 0.16);
        this.tetherPos[j + 5] = p.z + o * 0.18;
        draw += 2;
      }
      if (o > 0.62) {
        col.setRGB(0.06, 0.035, 0.035);
      } else if (o > 0.05) {
        col.setRGB(1.0 * (1 - o), 0.18 * (1 - o) + 0.35 * o, 0.3 * (1 - o));
      } else {
        col.setRGB(0.24, 0.9, 1.0);
      }
      this.mesh.setColorAt(i, col);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    (this.tether.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    this.tether.geometry.setDrawRange(0, draw);
  }

  update(_elapsed: number, dt: number) {
    this.paint(dt);
  }

  view(): StationView {
    const t = TIERS.find((x) => x.n === this.tier) ?? TIERS[4];
    return {
      big: {
        value: this.mode === 'ideal' ? '100.0%' : `${t.fid.toFixed(1)}%`,
        caption:
          this.mode === 'ideal'
            ? `ideal simulator · N = ${t.n} · 1,024 of 1,024`
            : `ground-truth fidelity · N = ${t.n}`,
        tone: this.mode === 'ideal' ? 'quantum' : 'alert',
      },
      status: `N = ${t.n}`,
      selector: {
        label: 'Register size · 1,024 shots each',
        items: TIERS.map((x) => ({
          id: `tier:${x.n}`,
          label: `${x.n} qubits`,
          sub: `${x.fid.toFixed(1)}%`,
          active: x.n === this.tier,
        })),
      },
      metrics: [
        { label: 'Data qubits', value: `${t.n}` },
        { label: 'Physical qubits', value: `${t.phys}`, tone: 'dim' },
        {
          label: this.mode === 'ideal' ? 'Correct shots' : 'Correct shots',
          value: this.mode === 'ideal' ? '1,024 / 1,024' : `${t.ok} / 1,024`,
          tone: 'hi',
        },
        { label: 'Missed shots', value: this.mode === 'ideal' ? '0' : `${SHOTS - t.ok}` },
        { label: 'Error rate', value: this.mode === 'ideal' ? '0.0%' : `${(100 - t.fid).toFixed(1)}%`, tone: this.mode === 'ideal' ? 'dim' : undefined },
      ],
      chart: {
        title: 'Ground-truth fidelity',
        caption: '1,024 shots per tier',
        min: 50,
        max: 100,
        labels: TIERS.map((x) => x.n + 'q'),
        measured: TIERS.map((x) => x.fid),
        ideal: TIERS.map(() => 100),
        active: Math.max(0, TIERS.findIndex((x) => x.n === this.tier)),
        activeSeries: this.mode === 'ideal' ? 'ideal' : 'measured',
      },
      note: 'Noise model fitted to Eagle r3 calibration — not a live queue. ibm_brisbane was retired in Nov 2025.',
      actions: [
        {
          id: 'mode:ideal',
          label: 'Simulator',
          pressed: this.mode === 'ideal',
          kbd: 'Space',
        },
        { id: 'mode:real', label: 'Real noise', pressed: this.mode === 'real' },
      ],
    };
  }

  dispose() {
    this.sphere.dispose();
    this.tether.geometry.dispose();
    (this.tether.material as THREE.Material).dispose();
    (this.mesh.material as THREE.Material).dispose();
    for (const l of this.labels) (l.material as THREE.SpriteMaterial).dispose();
  }
}

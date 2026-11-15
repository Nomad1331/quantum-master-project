import * as THREE from 'three';
import type { Engine } from '../engine/Engine';
import type { CamTarget, Station, StationView } from '../engine/types';
import { glowSprite, textSprite } from '../engine/pick';

const POINTS = [
  { n: 4, fid: 98.2 },
  { n: 6, fid: 91.5 },
  { n: 8, fid: 82.1 },
  { n: 10, fid: 71.4 },
  { n: 12, fid: 59.3 },
];

/** Beat 09 — the five measured points, alone, as the last thing on screen. */
export class Close implements Station {
  readonly id = 'close';
  readonly group = new THREE.Group();
  cam: CamTarget = {
    pos: [0.4, 1.5, 9.6],
    look: [0, 0.7, 0],
    fov: 34,
    bias: 0.12,
  };

  private dots: THREE.Sprite[] = [];
  private labels: THREE.Sprite[] = [];

  constructor(engine: Engine) {
    const x0 = -2.6;
    const dx = 1.3;
    const y = (f: number) => (f - 55) * 0.062;
    const axisY = -1.25;

    const pts: THREE.Vector3[] = [];
    POINTS.forEach((p, i) => {
      const x = x0 + i * dx;
      pts.push(new THREE.Vector3(x, y(p.fid), 0));
    });

    // ideal reference line
    const ideal = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x0 - 0.3, y(100), 0),
        new THREE.Vector3(x0 + 4 * dx + 0.3, y(100), 0),
      ]),
      new THREE.LineDashedMaterial({
        color: 0x3fe4ff,
        dashSize: 0.12,
        gapSize: 0.1,
        transparent: true,
        opacity: 0.5,
      }),
    );
    ideal.computeLineDistances();
    this.group.add(ideal);

    const fall = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0xff3159, transparent: true, opacity: 0.6 }),
    );
    this.group.add(fall);

    POINTS.forEach((p, i) => {
      const s = glowSprite(0xff3159, 0.42, 0.95);
      s.position.copy(pts[i]);
      this.group.add(s);
      this.dots.push(s);

      const l = textSprite(`${p.fid.toFixed(1)}`, { color: '#ff8fa3', worldHeight: 0.16 });
      l.position.set(pts[i].x, pts[i].y + 0.3, 0);
      this.group.add(l);
      this.labels.push(l);

      const nl = textSprite(`N=${p.n}`, { color: '#6b7686', worldHeight: 0.15 });
      nl.position.set(pts[i].x, axisY, 0);
      this.group.add(nl);
      this.labels.push(nl);
    });

    const cap = textSprite('GROUND-TRUTH FIDELITY · 1,024 SHOTS PER TIER', {
      color: '#7e8899',
      worldHeight: 0.17,
    });
    cap.position.set(0, axisY - 0.34, 0);
    this.group.add(cap);
    this.labels.push(cap);

    void engine;
  }

  update(_elapsed: number, dt: number) {
    const k = Math.min(1, dt * 2);
    for (const d of this.dots) {
      const m = d.material as THREE.SpriteMaterial;
      m.opacity = Math.min(0.95, m.opacity + k * 0.05);
    }
  }

  view(): StationView {
    return {
      big: { value: '98.2 → 59.3%', caption: 'four qubits to twelve · same circuit', tone: 'alert' },
      status: 'END',
      metrics: [
        { label: 'Ideal fidelity, all tiers', value: '100.0%', tone: 'dim' },
        { label: 'Worst measured tier', value: '59.3%' },
        { label: 'Depth, 4 → 12 bits', value: '15 → 68' },
        { label: 'ECR pulses, 4 → 12 bits', value: '3 → 19' },
        { label: 'Remedy', value: 'error correction', tone: 'hi' },
      ],
      note:
        'The query advantage does not decay; the hardware does. Every point on this line is the algorithm doing exactly the right thing on a machine that ran out of coherence first. Cryostat model by Onri Jay Benally, CC BY 4.0.',
      actions: [],
    };
  }

  dispose() {
    this.group.traverse((o) => {
      { const l = o as THREE.Line; if (l.isLine) l.geometry.dispose(); }
    });
    for (const d of this.dots) (d.material as THREE.Material).dispose();
    for (const l of this.labels) (l.material as THREE.SpriteMaterial).dispose();
  }
}

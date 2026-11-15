import * as THREE from 'three';
import type { Engine } from '../engine/Engine';
import type { CamTarget, PointerInfo, Station, StationView } from '../engine/types';
import { glowSprite, pick, textSprite } from '../engine/pick';

const TRACES = 8;
const PATTERNS = 1 << TRACES;
const COL_IDLE = 0xb0713c;
const COL_HOT = 0xff3159;

/**
 * Beat 06 — a hardware trojan.
 *
 * Eight traces between an ALU and a memory block; click any line to plant a
 * backdoor on it. Exhaustive testing walks all 2^8 input patterns with one pin
 * and still cannot say which line carries the extra gates — that is the honest
 * result, not a slow way to find them. The quantum pass reads every line in
 * parallel and names the offender in one cycle.
 */
export class Trojan implements Station {
  readonly id = 'trojan';
  readonly group = new THREE.Group();
  cam: CamTarget = {
    pos: [0.85, 3.9, 6.2],
    look: [0, 0.35, 0],
    fov: 34,
    bias: 0.1,
  };

  private traces: THREE.Mesh[] = [];
  private beams: THREE.Mesh[] = [];
  private trojanTrace = -1;
  private planted = false;
  private mode: 'idle' | 'classical' | 'quantum' | 'found' = 'idle';
  private t = 0;
  private patternsRun = 0;
  private found = -1;

  private probe: THREE.Mesh;
  private beamsensor: THREE.Group;
  private spark: THREE.Sprite;
  private label: THREE.Sprite;
  private engine: Engine;

  constructor(engine: Engine) {
    this.engine = engine;
    const mat = engine.mat;

    const dieMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0e14,
      metalness: 0.4,
      roughness: 0.5,
      envMapIntensity: 0.4,
    });
    const die = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.26, 3.8), dieMat);
    this.group.add(die);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.1, 4.1), mat.steel);
    rim.position.y = -0.17;
    this.group.add(rim);

    for (const x of [-2.15, 2.15]) {
      const blk = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 3.0), mat.ceramic);
      blk.position.set(x, 0.15, 0);
      this.group.add(blk);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.015, 2.8), mat.ceramic);
      cap.position.set(x, 0.238, 0);
      this.group.add(cap);
    }

    // eight bus lines — each with its own material so one can turn red alone
    for (let i = 0; i < TRACES; i++) {
      const z = (i - (TRACES - 1) / 2) * 0.4;
      const tr = new THREE.Mesh(
        new THREE.BoxGeometry(3.1, 0.02, 0.075),
        new THREE.MeshStandardMaterial({ color: COL_IDLE, metalness: 1, roughness: 0.35 }),
      );
      tr.position.set(0, 0.14, z);
      this.traces.push(tr);
      this.group.add(tr);
    }

    // the trojan: a rogue ring oscillator sitting on one trace
    const tg = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 6, 18), mat.gold);
    ring.rotation.x = Math.PI / 2;
    tg.add(ring);
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.1), mat.copper);
      b.position.set(Math.cos((i / 3) * 6.28) * 0.2, 0, Math.sin((i / 3) * 6.28) * 0.2);
      tg.add(b);
    }
    tg.visible = false;
    tg.name = 'trojan';
    this.group.add(tg);

    // classical: one mechanical pin
    this.probe = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.55, 4), mat.steel);
    this.probe.position.set(-2.4, 1.0, 0);
    this.probe.rotation.x = Math.PI;
    this.probe.visible = false;
    this.group.add(this.probe);

    // quantum: an eight-beam sensor bar that comes down over the whole bus
    this.beamsensor = new THREE.Group();
    for (let i = 0; i < TRACES; i++) {
      const z = (i - (TRACES - 1) / 2) * 0.4;
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 4), mat.steel);
      head.rotation.x = Math.PI;
      head.position.set(0, 1.05, z);
      this.beamsensor.add(head);
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, 0.75, 0.055),
        new THREE.MeshBasicMaterial({
          color: 0x46e6ff,
          transparent: true,
          opacity: 0,
          toneMapped: false,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      beam.position.set(0, 0.62, z);
      this.beams.push(beam);
      this.beamsensor.add(beam);
    }
    this.beamsensor.visible = false;
    this.group.add(this.beamsensor);

    this.spark = glowSprite(0xff3159, 1.2, 0);
    this.group.add(this.spark);

    this.label = textSprite('CLICK A BUS LINE TO PLANT A TROJAN', {
      color: '#6f7a89',
      worldHeight: 0.17,
    });
    this.label.position.set(0, -0.62, 2.6);
    this.group.add(this.label);
  }

  private clearScan() {
    this.mode = 'idle';
    this.found = -1;
    this.patternsRun = 0;
    this.t = 0;
    this.beamsensor.visible = false;
    this.probe.visible = false;
    (this.spark.material as THREE.SpriteMaterial).opacity = 0;
    for (const m of this.traces) (m.material as THREE.MeshStandardMaterial).color.setHex(COL_IDLE);
    this.group.getObjectByName('trojan')!.visible = false;
  }

  reset() {
    this.planted = false;
    this.trojanTrace = -1;
    this.clearScan();
  }

  private plantOn(line: number) {
    this.clearScan();
    this.planted = true;
    this.trojanTrace = line;
    const z = (line - (TRACES - 1) / 2) * 0.4;
    const tg = this.group.getObjectByName('trojan')!;
    tg.position.set(-0.9 + Math.random() * 1.8, 0.19, z);
    (this.label.material as THREE.SpriteMaterial).map?.dispose();
    const next = textSprite(`TROJAN PLANTED ON BUS LINE #${line + 1}`, {
      color: '#ff8fa3',
      worldHeight: 0.17,
    });
    next.position.copy(this.label.position);
    this.group.remove(this.label);
    this.label = next;
    this.group.add(this.label);
  }

  action(id: string): void {
    if (id === 'plant') this.plantOn(Math.floor(Math.random() * TRACES));
    if (id === 'classical') {
      if (!this.planted) this.plantOn(Math.floor(Math.random() * TRACES));
      this.clearScan();
      this.planted = true;
      this.mode = 'classical';
      this.probe.visible = true;
    }
    if (id === 'quantum') {
      if (!this.planted) this.plantOn(Math.floor(Math.random() * TRACES));
      this.clearScan();
      this.planted = true;
      this.mode = 'quantum';
      this.beamsensor.visible = true;
    }
    if (id === 'clear') this.reset();
  }

  click(p: PointerInfo) {
    const hits = pick(p.ndc, this.engine.camera, this.traces);
    if (!hits.length) return;
    const i = this.traces.indexOf(hits[0].object as THREE.Mesh);
    if (i >= 0) this.plantOn(i);
  }

  update(elapsed: number, dt: number) {
    this.t += dt;

    if (this.mode === 'classical') {
      // one pin, walking the bus line by line: 32 patterns on Bus 0, then Bus 1,
      // and so on. It gets there — 256 patterns later.
      this.patternsRun = Math.min(PATTERNS, Math.floor(this.t * 26));
      const line = Math.min(TRACES - 1, Math.floor(this.patternsRun / 32));
      const z = (line - (TRACES - 1) / 2) * 0.4;
      this.probe.position.x = -1.9 + ((this.patternsRun % 32) / 31) * 3.8;
      this.probe.position.z = z;
      if (this.patternsRun >= PATTERNS) {
        this.mode = 'found';
        this.found = this.trojanTrace;
        const tr = this.traces[this.found];
        if (tr) (tr.material as THREE.MeshStandardMaterial).color.setHex(COL_HOT);
        this.group.getObjectByName('trojan')!.visible = true;
        this.probe.visible = false;
        this.spark.position.set(0, 0.3, (this.found - (TRACES - 1) / 2) * 0.4);
      }
    }

    if (this.mode === 'quantum') {
      const k = Math.min(1, this.t / 0.7);
      this.beamsensor.position.y = 0.55 * (1 - k);
      const flick = 0.55 + Math.sin(elapsed * 26) * 0.25;
      for (const b of this.beams) (b.material as THREE.MeshBasicMaterial).opacity = flick * k;
      if (k >= 1) {
        this.mode = 'found';
        this.found = this.trojanTrace;
        const tr = this.traces[this.found];
        if (tr) (tr.material as THREE.MeshStandardMaterial).color.setHex(COL_HOT);
        const beam = this.beams[this.found];
        if (beam) {
          (beam.material as THREE.MeshBasicMaterial).color.setHex(COL_HOT);
          (beam.material as THREE.MeshBasicMaterial).opacity = 1;
        }
        for (let i = 0; i < this.beams.length; i++) {
          if (i !== this.found) (this.beams[i].material as THREE.MeshBasicMaterial).opacity = 0.08;
        }
        this.group.getObjectByName('trojan')!.visible = true;
        const z = (this.found - (TRACES - 1) / 2) * 0.4;
        this.spark.position.set(0, 0.3, z);
      }
    }

    if (this.mode === 'found') {
      const pulse = 0.5 + Math.sin(elapsed * 8) * 0.5;
      (this.spark.material as THREE.SpriteMaterial).opacity = 0.35 + pulse * 0.55;
      this.spark.scale.setScalar(1.0 + pulse * 0.7);
    }
  }

  view(): StationView {
    const busy = this.mode === 'classical' || this.mode === 'quantum';
    const verdict =
      this.mode === 'found' ? `LINE ${this.found + 1}` : this.planted ? 'ARMED' : 'CLEAN';
    return {
      big: {
        value: verdict === 'LINE ' + (this.found + 1) && this.mode === 'found'
          ? `BUS ${this.found + 1}`
          : verdict,
        caption:
          this.mode === 'found'
            ? `TROJAN DETECTED ON BUS LINE ${this.found + 1} IN ${
                this.patternsRun > 0 ? '256 PATTERNS' : '1 CYCLE'
              }`
            : 'verdict',
        tone: this.mode === 'found' ? 'alert' : 'thermal',
      },
      status: this.mode === 'found' ? 'TROJAN FOUND' : busy ? 'SCANNING' : this.planted ? 'ARMED' : 'CLEAN',
      panel: {
        title: 'Audit',
        rows: [
          { k: 'sensor', v: this.mode === 'classical' ? '1 pin, serial' : this.mode === 'quantum' || this.mode === 'found' ? '8 beams, parallel' : 'idle' },
          { k: 'patterns run', v: `${this.patternsRun} / 256` },
          { k: 'queries', v: this.mode === 'found' ? '1' : '—', tone: 'hi' },
          { k: 'verdict', v: this.mode === 'found' ? `bus #${this.found + 1}` : '—' },
        ],
      },
      note:
        'Click any bus line to plant the backdoor on it. The single pin tests one line at a time and needs 256 patterns to get there; the eight parallel phase sensors read the whole bus in one cycle. Same verdict, 256 times the work.',
      actions: [
        { id: 'plant', label: this.planted ? 'Replant' : 'Plant trojan', kbd: 'Space', disabled: busy },
        { id: 'classical', label: 'Exhaustive scan', disabled: busy },
        { id: 'quantum', label: 'One-query scan', kind: 'primary', disabled: busy },
      ],
    };
  }

  dispose() {
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.geometry.dispose();
    });
    for (const t of this.traces) (t.material as THREE.Material).dispose();
    for (const b of this.beams) (b.material as THREE.Material).dispose();
    (this.spark.material as THREE.Material).dispose();
    (this.label.material as THREE.SpriteMaterial).dispose();
  }
}

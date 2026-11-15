import * as THREE from 'three';
import type { Engine } from '../engine/Engine';
import type { CamTarget, Station, StationView } from '../engine/types';
import { createChandelier, type Chandelier } from './chandelier';
import { clamp, textSprite } from '../engine/pick';

/** Real stage ladder of a dilution refrigerator, top flange to mixing chamber. */
const STAGES = [
  { label: '300 K', sub: 'flange', k: 300 },
  { label: '50 K', sub: 'plate', k: 50 },
  { label: '4 K', sub: 'plate', k: 4 },
  { label: '800 mK', sub: 'still', k: 0.8 },
  { label: '100 mK', sub: 'cold plate', k: 0.1 },
  { label: '15 mK', sub: 'mixing chamber', k: 0.015 },
];

type PulseKind = 'h' | 'x' | 'z' | 'read';
type QState = '0' | '+' | '1' | '-';

const PULSE_INFO: Record<PulseKind, { label: string; carrier: string; dur: string; name: string }> = {
  h: { label: 'H pulse', carrier: '4.920 GHz', dur: '20.0 ns · π/2', name: 'H' },
  x: { label: 'X pulse', carrier: '4.920 GHz', dur: '40.0 ns · π', name: 'X' },
  z: { label: 'Z pulse', carrier: '4.905 GHz', dur: 'virtual Z · phase', name: 'Z' },
  read: { label: 'Readout', carrier: '7.000 GHz', dur: '300 ns · resonator', name: 'M' },
};

const STATE_TEXT: Record<QState, { ket: string; sub: string; tone: 'quantum' | 'alert' | 'thermal' | 'dim' }> = {
  '0': { ket: '|0⟩', sub: 'ground · clockwise current', tone: 'quantum' },
  '+': { ket: '|+⟩', sub: 'superposition · both directions', tone: 'quantum' },
  '1': { ket: '|1⟩', sub: 'excited · anticlockwise current', tone: 'alert' },
  '-': { ket: '|−⟩', sub: 'superposition · phase flipped', tone: 'thermal' },
};

const CHIP_Y = -5.35;

const fmt = (k: number) => (k >= 1 ? `${k.toFixed(0)} K` : `${(k * 1000).toFixed(0)} mK`);

/**
 * Beat 03 — the physical machine.
 *
 * The die sits under the mixing chamber where the coax actually lands. The
 * current loop around the transmon is the qubit state: one direction is |0>,
 * the other is |1>, both at once is superposition, and a readout pulse
 * collapses it to one.
 */
export class Cryostat implements Station {
  readonly id = 'cryostat';
  readonly group = new THREE.Group();
  cam: CamTarget = {
    pos: [0, 1.7, 19.8],
    look: [0, 0.15, 0],
    fov: 33,
    bias: 0.13,
  };

  private engine: Engine;
  private chandelier: Chandelier;
  private stage = 0;
  private pumping = 0;

  private pulse: 'idle' | 'drowning' | 'clean' | 'arrived' | 'drowned' = 'idle';
  private pulseT = 0;
  private kind: PulseKind = 'h';
  private state: QState = '0';
  private lastFrom: QState = '0';
  private focus: 'cryostat' | 'chip' = 'cryostat';

  // chip
  private cwPivot = new THREE.Group();
  private acwPivot = new THREE.Group();
  private cwMat: THREE.MeshBasicMaterial;
  private acwMat: THREE.MeshBasicMaterial;
  private kets: Record<QState, THREE.Sprite>;
  private chipLight: THREE.PointLight;

  constructor(engine: Engine) {
    this.engine = engine;
    this.chandelier = createChandelier(engine.mat);
    this.group.add(this.chandelier.group);

    const mat = engine.mat;
    const chip = new THREE.Group();
    chip.position.set(0, CHIP_Y, 0);
    this.group.add(chip);

    const die = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.05, 1.8),
      new THREE.MeshPhysicalMaterial({ color: 0x0b0f16, metalness: 0.55, roughness: 0.22, envMapIntensity: 0.9 }),
    );
    chip.add(die);

    for (const sx of [-1, 1]) {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.035, 0.78), mat.gold);
      pad.position.set(sx * 0.34, 0.045, 0);
      chip.add(pad);
    }
    const junction = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.05, 0.1),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.25, envMapIntensity: 1.4 }),
    );
    junction.position.y = 0.05;
    chip.add(junction);

    // the loop: two arcs, one per current direction
    const rail = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.008, 6, 96),
      new THREE.MeshBasicMaterial({ color: 0x2a3540, toneMapped: false }),
    );
    rail.rotation.x = Math.PI / 2;
    rail.position.y = 0.09;
    chip.add(rail);

    const arcGeo = new THREE.TorusGeometry(0.92, 0.024, 8, 48, 1.45);
    this.cwMat = new THREE.MeshBasicMaterial({ color: 0x3fe4ff, toneMapped: false });
    this.acwMat = new THREE.MeshBasicMaterial({ color: 0xff3ba8, toneMapped: false });

    const cwArc = new THREE.Mesh(arcGeo, this.cwMat);
    cwArc.rotation.x = Math.PI / 2;
    this.cwPivot.position.y = 0.1;
    this.cwPivot.add(cwArc);
    chip.add(this.cwPivot);

    const acwArc = new THREE.Mesh(arcGeo, this.acwMat);
    acwArc.rotation.x = Math.PI / 2;
    this.acwPivot.position.y = 0.1;
    this.acwPivot.add(acwArc);
    chip.add(this.acwPivot);

    this.chipLight = new THREE.PointLight(0x3fe4ff, 1.1, 4.5);
    this.chipLight.position.set(0, 0.85, 0);
    chip.add(this.chipLight);

    const mk = (text: string, color: string) => {
      const sp = textSprite(text, { color, worldHeight: 0.3 });
      sp.position.set(0, 0.85, 0.95);
      sp.visible = false;
      chip.add(sp);
      return sp;
    };
    this.kets = {
      '0': mk('|0⟩', '#9df4ff'),
      '1': mk('|1⟩', '#ff86c6'),
      '+': mk('|+⟩', '#ffffff'),
      '-': mk('|−⟩', '#ffc169'),
    };
    this.kets['0'].visible = true;

    this.apply();
    this.syncCam();
  }

  private get cold() {
    return this.stage / (STAGES.length - 1);
  }

  private apply(instant = true) {
    this.chandelier.setCold(this.cold, instant);
  }

  private syncCam() {
    this.cam =
      this.focus === 'chip'
        ? { pos: [0.55, -4.55, 5.2], look: [0, CHIP_Y + 0.08, 0], fov: 32, bias: 0.1 }
        : { pos: [0, 1.7, 19.8], look: [0, 0.15, 0], fov: 33, bias: 0.13 };
  }

  reset() {
    this.stage = 0;
    this.pumping = 0;
    this.pulse = 'idle';
    this.pulseT = 0;
    this.state = '0';
    this.focus = 'cryostat';
    this.apply();
    this.syncCam();
    this.engine.refocus();
  }

  enter() {
    this.apply();
  }

  private gate(kind: PulseKind) {
    const s = this.state;
    this.lastFrom = s;
    let next: QState = s;
    if (kind === 'h') next = s === '0' ? '+' : s === '+' ? '0' : s === '1' ? '-' : '1';
    else if (kind === 'x') next = s === '0' ? '1' : s === '1' ? '0' : s;
    else if (kind === 'z') next = s === '+' ? '-' : s === '-' ? '+' : s;
    else next = s === '0' || s === '1' ? s : Math.random() < 0.5 ? '0' : '1';
    this.state = next;
  }

  action(id: string) {
    if (id.startsWith('stage:')) {
      this.stage = clamp(Number(id.slice(6)), 0, STAGES.length - 1);
      this.pumping = 0;
      this.pulse = 'idle';
      this.apply();
      return;
    }
    if (id === 'pump') {
      this.pumping = this.pumping > 0 ? 0 : 1;
      this.stage = 0;
      this.pulse = 'idle';
      this.apply();
      return;
    }
    if (id === 'view:cryostat' || id === 'view:chip') {
      this.focus = id === 'view:chip' ? 'chip' : 'cryostat';
      this.syncCam();
      this.engine.refocus();
      return;
    }
    if (id.startsWith('pulse:')) {
      this.kind = id.slice(6) as PulseKind;
      const coldEnough = this.stage === STAGES.length - 1;
      this.pulse = coldEnough ? 'clean' : 'drowning';
      this.pulseT = 0;
      this.chandelier.pulse(coldEnough);
    }
  }

  update(elapsed: number, dt: number) {
    if (this.pumping > 0) {
      this.pumping += dt * 0.62;
      const t = Math.min(1, this.pumping);
      const eased = 1 - Math.pow(1 - t, 2.2);
      this.stage = Math.min(STAGES.length - 1, Math.floor(eased * STAGES.length));
      this.apply(false);
      if (t >= 1) {
        this.pumping = 0;
        this.stage = STAGES.length - 1;
        this.apply(false);
      }
    }
    this.chandelier.update(elapsed, dt);

    if (this.pulse !== 'idle') {
      this.pulseT += dt;
      if (this.pulse === 'drowning' && this.pulseT > 1.0) this.pulse = 'drowned';
      if (this.pulse === 'clean' && this.pulseT > 1.75) {
        this.pulse = 'arrived';
        this.gate(this.kind);
      }
    }

    // current direction follows the state
    const s = this.state;
    const dual = s === '+' || s === '-';
    const shimmer = dual ? 0.55 + Math.sin(elapsed * 6.5) * 0.45 : 1;

    this.cwPivot.visible = s === '0' || s === '+' || s === '-';
    this.acwPivot.visible = s === '1' || dual;

    const col = s === '-' ? 0xffc169 : 0x3fe4ff;
    if (s === '0' || dual) this.cwMat.color.setHex(col);
    if (dual) {
      this.acwMat.color.setHex(s === '-' ? 0xffc169 : 0xff3ba8);
    }

    this.cwMat.opacity = 1;
    this.acwMat.opacity = 1;
    (this.cwMat as THREE.MeshBasicMaterial).transparent = dual;
    (this.acwMat as THREE.MeshBasicMaterial).transparent = dual;
    this.cwMat.opacity = dual ? shimmer : 1;
    this.acwMat.opacity = dual ? shimmer : 1;

    this.cwPivot.rotation.y -= dt * 1.55;
    this.acwPivot.rotation.y += dt * 1.55;

    for (const k of Object.keys(this.kets) as QState[]) this.kets[k].visible = k === s;

    this.chipLight.color.setHex(s === '1' ? 0xff3ba8 : s === '-' ? 0xffc169 : 0x3fe4ff);
    this.chipLight.intensity = 0.9 + (dual ? shimmer * 0.9 : 0.25);
  }

  view(): StationView {
    const atBottom = this.stage === STAGES.length - 1;
    const k = STAGES[this.stage].k;
    const info = PULSE_INFO[this.kind];
    const st = STATE_TEXT[this.state];
    const lost = this.pulse === 'drowning' || this.pulse === 'drowned';

    const status = lost
      ? 'SIGNAL LOST'
      : this.pulse === 'clean' || this.pulse === 'arrived'
        ? 'PULSE IN FLIGHT'
        : atBottom
          ? 'READY · 15 mK'
          : this.pumping > 0
            ? 'PUMPING DOWN'
            : 'WARM';

    const banner = lost
      ? { text: '⚠ signal drowned by thermal noise  ·  k_B·T >> h·f  ·  decoherence in < 0.001 ns', tone: 'alert' as const }
      : this.pulse === 'arrived'
        ? {
            text:
              this.kind === 'read'
                ? `readout: collapsed to ${st.ket}  ·  50/50 shot`
                : `${info.name} pulse arrived  ·  ${STATE_TEXT[this.lastFrom].ket} → ${st.ket}  ·  ${info.dur}`,
            tone: (this.state === '1' ? 'alert' : this.state === '-' ? 'thermal' : 'quantum') as
              | 'alert'
              | 'thermal'
              | 'quantum',
          }
        : undefined;

    return {
      big: { value: fmt(k), caption: `${STAGES[this.stage].sub} · stage ${this.stage + 1} of 6`, tone: 'thermal' },
      status,
      banner,
      views: [
        { id: 'view:cryostat', label: 'Chandelier', active: this.focus === 'cryostat' },
        { id: 'view:chip', label: 'Chip', active: this.focus === 'chip' },
      ],
      selector: {
        label: 'Cooling ladder',
        items: STAGES.map((s, i) => ({
          id: `stage:${i}`,
          label: s.label,
          sub: s.sub,
          active: i === this.stage,
        })),
      },
      panel: {
        title: `RF drive · ${info.name} pulse`,
        rows: [
          { k: 'carrier', v: info.carrier },
          { k: 'duration', v: info.dur },
          { k: 'target', v: 'Q0 transmon' },
          { k: 'state', v: st.ket + ' · ' + st.sub.split(' · ')[0], tone: this.state === '0' ? 'dim' : 'hi' },
          { k: 'coherence', v: 'T₁ 240 µs' },
        ],
      },
      note:
        'The die sits under the mixing chamber where the coax lands. Fire warm and the pulse dies on the way down.',
      actions: [
        {
          id: 'pump',
          label: this.pumping > 0 ? 'Stop' : atBottom ? 'Warm back up' : 'Pump down',
          kind: 'primary',
          kbd: 'Space',
        },
        { id: 'pulse:h', label: 'H π/2', kbd: 'H' },
        { id: 'pulse:x', label: 'X π', kbd: 'X' },
        { id: 'pulse:z', label: 'Z phase', kbd: 'Z' },
        { id: 'pulse:read', label: 'Readout', kbd: 'M' },
      ],
    };
  }

  dispose() {
    this.chandelier.dispose();
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.geometry.dispose();
    });
    for (const k of Object.keys(this.kets) as QState[]) (this.kets[k].material as THREE.SpriteMaterial).dispose();
    this.cwMat.dispose();
    this.acwMat.dispose();
  }
}

import * as THREE from 'three';
import type { Engine } from '../engine/Engine';
import type { CamTarget, Station, StationView } from '../engine/types';
import { textSprite } from '../engine/pick';

const BITS = 8;
const MASK = 0x1d; // x^8 + x^4 + x^3 + x^2 + 1 — primitive, so the period is 255
const PERIOD = (1 << BITS) - 1;

/**
 * Beat 07 — a linear stream cipher.
 *
 * A maximal 8-bit LFSR (taps at 0, 2, 3, 4). The keystream looks random and is
 * an exactly linear function of the register, so one query over the recurrence
 * hands back the whole tap mask. Real A5/1 adds nonlinearity on top; the linear
 * layer still falls first, which is the point worth making carefully.
 */
export class StreamCipher implements Station {
  readonly id = 'stream-cipher';
  readonly group = new THREE.Group();
  cam: CamTarget = {
    pos: [0.1, 1.3, 7.4],
    look: [0, 0.15, 0],
    fov: 34,
    bias: 0.1,
  };

  private cells: THREE.Mesh[] = [];
  private ksCells: THREE.Mesh[] = [];
  private tapLines: THREE.Line[] = [];
  private state = 0b10110101;
  private ks: number[] = [];
  private solved = false;
  private auto = false;
  private clockT = 0;
  private label: THREE.Sprite;
  private labels: THREE.Sprite[] = [];
  private solvedLabel: THREE.Sprite;

  constructor(engine: Engine) {
    const mat = engine.mat;

    // A flat diagram in space rather than a machine: this is a cipher, and the
    // register, its taps and the keystream all have to be legible at once.
    const railY = 0.4;
    const regY = 1.15;
    const ksY = -1.35;
    const tapMat = new THREE.LineBasicMaterial({ color: 0x8b97a6, transparent: true, opacity: 0.18 });

    // register cells
    for (let i = 0; i < BITS; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), mat.ceramic.clone());
      c.position.set(-1.75 + i * 0.5, regY, 0);
      this.cells.push(c);
      this.group.add(c);
    }

    // the feedback rail, and one drop line per tapped bit
    const railPts: THREE.Vector3[] = [
      new THREE.Vector3(-1.95, railY, 0),
      new THREE.Vector3(2.3, railY, 0),
    ];
    this.group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(railPts), mat.wireThermal));

    for (let i = 0; i < BITS; i++) {
      if (!((MASK >> i) & 1)) continue;
      const x = -1.75 + i * 0.5;
      const g = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x, regY - 0.22, 0),
        new THREE.Vector3(x, railY, 0),
      ]);
      const l = new THREE.Line(g, tapMat);
      this.tapLines.push(l);
      this.group.add(l);
    }

    const xor = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), mat.emitThermal);
    xor.position.set(2.3, railY, 0);
    this.group.add(xor);

    // feedback path from the XOR back to the head of the register
    const fb = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(2.3, railY, 0),
      new THREE.Vector3(2.62, railY, 0),
      new THREE.Vector3(2.62, regY + 0.42, 0),
      new THREE.Vector3(-1.95, regY + 0.42, 0),
      new THREE.Vector3(-1.95, regY, 0),
    ]);
    this.group.add(new THREE.Line(fb, mat.wireThermal));

    // keystream row
    for (let i = 0; i < 12; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), mat.ceramic.clone());
      c.position.set(-1.75 + i * 0.36, ksY, 0);
      this.ksCells.push(c);
      this.group.add(c);
    }

    const ksLabel = textSprite('KEYSTREAM · NEWEST FIRST', { color: '#6f7a89', worldHeight: 0.16 });
    ksLabel.position.set(0, ksY + 0.42, 0);
    this.group.add(ksLabel);
    this.labels.push(ksLabel);

    const tapLabel = textSprite('TAP MASK', { color: '#6f7a89', worldHeight: 0.16 });
    tapLabel.position.set(-2.55, railY, 0);
    this.group.add(tapLabel);
    this.labels.push(tapLabel);

    this.label = textSprite('8-BIT LFSR', { color: '#7e8899', worldHeight: 0.18 });
    this.label.position.set(0, regY + 0.62, 0);
    this.group.add(this.label);

    this.solvedLabel = textSprite('MASK RECOVERED · ONE QUERY', { color: '#ffae3b', worldHeight: 0.19 });
    this.solvedLabel.position.set(0, ksY - 0.55, 0);
    this.solvedLabel.visible = false;
    this.group.add(this.solvedLabel);

    this.paint();
  }

  private paint() {
    for (let i = 0; i < BITS; i++) {
      const bit = (this.state >> i) & 1;
      const m = this.cells[i].material as THREE.MeshStandardMaterial;
      m.color.setHex(bit ? 0xffae3b : 0x1b2027);
      m.emissive.setHex(bit ? 0xff8a1f : 0x000000);
      m.emissiveIntensity = bit ? 0.55 : 0;
    }
    for (let i = 0; i < this.ksCells.length; i++) {
      const bit = this.ks[i] ?? 0;
      const m = this.ksCells[i].material as THREE.MeshStandardMaterial;
      m.color.setHex(bit ? 0x3fe4ff : 0x14181f);
      m.emissive.setHex(bit ? 0x2fbcd6 : 0x000000);
      m.emissiveIntensity = bit ? 0.5 : 0;
    }
    for (const l of this.tapLines) {
      (l.material as THREE.LineBasicMaterial).opacity = this.solved ? 0.95 : 0.2;
      (l.material as THREE.LineBasicMaterial).color.setHex(this.solved ? 0xffae3b : 0x8b97a6);
    }
    this.solvedLabel.visible = this.solved;
  }

  private clock() {
    let parity = 0;
    for (let i = 0; i < BITS; i++) if ((MASK >> i) & 1) parity ^= (this.state >> i) & 1;
    this.state = ((this.state >> 1) | (parity << (BITS - 1))) & 0xff;
    this.ks.unshift(parity);
    if (this.ks.length > 14) this.ks.pop();
    this.paint();
  }

  reset() {
    this.state = 0b10110101;
    this.ks = [];
    this.solved = false;
    this.auto = false;
    this.paint();
  }

  action(id: string) {
    if (id === 'clock') this.clock();
    if (id === 'auto') this.auto = !this.auto;
    if (id === 'solve') {
      if (!this.solved) {
        this.solved = true;
        this.paint();
      }
    }
  }

  update(_elapsed: number, dt: number) {
    if (!this.auto) return;
    this.clockT += dt;
    if (this.clockT > 0.16) {
      this.clockT = 0;
      this.clock();
    }
  }

  view(): StationView {
    const bin = this.state.toString(2).padStart(8, '0');
    return {
      big: {
        value: this.solved ? MASK.toString(2).padStart(8, '0') : bin,
        caption: this.solved ? 'recovered tap mask' : 'register state',
        tone: 'thermal',
      },
      status: this.solved ? 'MASK RECOVERED' : this.auto ? 'CLOCKING' : 'IDLE',
      metrics: [
        { label: 'Keystream, newest first', value: this.ks.join('') || '—' },
        { label: 'Taps in mask', value: String(MASK.toString(2).split('').filter((c) => c === '1').length) },
        { label: 'Period, maximal taps', value: String(PERIOD), tone: 'dim' },
        { label: 'Queries to recover', value: this.solved ? '1' : '—', tone: 'hi' },
      ],
      panel: {
        title: this.solved ? 'Intercept · decrypted' : 'Intercept · ciphertext',
        rows: [
          { k: 'ciphertext', v: '&*#@!^%892', wide: true },
          {
            k: this.solved ? 'plaintext' : 'plaintext',
            v: this.solved ? 'Nomad Labs SECURE CHANNEL' : '░░░░░░░ ░░░░░░░░░░░░░ ░░░░░░░',
            tone: this.solved ? 'hi' : 'dim',
            wide: true,
          },
          { k: 'mask recovered', v: this.solved ? '1 query' : 'not yet', tone: this.solved ? 'hi' : undefined },
        ],
      },
      note:
        'The keystream is a linear function of the state, so the mask is a parity problem and one query solves it. A5/1 adds nonlinear clocking on top, which is why it does not fall in one query — the linear layer underneath still does.',
      actions: [
        { id: 'clock', label: 'Clock once', kbd: 'Space' },
        { id: 'auto', label: this.auto ? 'Stop' : 'Run clock', kind: this.solved ? 'default' : 'primary', pressed: this.auto },
        { id: 'solve', label: this.solved ? 'Solved' : 'Recover mask', disabled: this.solved },
      ],
    };
  }

  dispose() {
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.geometry.dispose();
        if (this.cells.includes(m) || this.ksCells.includes(m)) (m.material as THREE.Material).dispose();
      }
      { const l = o as THREE.Line; if (l.isLine) l.geometry.dispose(); }
    });
    for (const l of this.labels) (l.material as THREE.SpriteMaterial).dispose();
    (this.label.material as THREE.SpriteMaterial).dispose();
    (this.solvedLabel.material as THREE.SpriteMaterial).dispose();
  }
}

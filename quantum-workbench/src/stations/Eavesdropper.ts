import * as THREE from 'three';
import type { Engine } from '../engine/Engine';
import type { CamTarget, Station, StationView } from '../engine/types';
import { glowSprite, textSprite } from '../engine/pick';

const PULSES = 9;
const SPEED = 0.85; // fraction of the link per second
const SPARKS = 150;

/**
 * Beat 08 — the eavesdropper.
 *
 * Alice sends single photons in one of two bases down a straight optical core.
 * Eve must guess the basis and resend; when she guesses wrong the bit flips.
 * Wrong basis half the time, wrong bit half of those: 25% of the sifted key.
 */
export class Eavesdropper implements Station {
  readonly id = 'eavesdropper';
  readonly group = new THREE.Group();
  cam: CamTarget = {
    pos: [0.3, 2.0, 8.8],
    look: [0, 0.55, 0],
    fov: 34,
    bias: 0.12,
  };

  private AX = 2.5;
  private AY = 0.95;
  private pulses: { sprite: THREE.Sprite; t: number; basis: number; hit: boolean }[] = [];
  private eve = new THREE.Group();
  private jawL: THREE.Mesh;
  private jawR: THREE.Mesh;
  private eveActive = false;
  private sent = 0;
  private errors = 0;
  private clamped = 0;
  private eveSince = 0;

  private sparkPos = new Float32Array(SPARKS * 3);
  private sparkVel = new Float32Array(SPARKS * 3);
  private sparkLife = new Float32Array(SPARKS);
  private sparkGeo = new THREE.BufferGeometry();
  private sparkAlpha = new Float32Array(SPARKS);
  private sparkPts: THREE.Points;
  private sparkCursor = 0;

  private faceMats: THREE.MeshBasicMaterial[] = [];
  private labelAlice: THREE.Sprite;
  private labelBob: THREE.Sprite;
  private labelEve: THREE.Sprite;
  private labelClamp: THREE.Sprite;

  constructor(engine: Engine) {
    const mat = engine.mat;
    const AX = this.AX;

    const mkBox = (x: number, name: string) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.6, 0.95), mat.ceramic);
      g.add(body);
      const faceMat = new THREE.MeshBasicMaterial({ color: 0x2f7d93, toneMapped: false });
      this.faceMats.push(faceMat);
      const face = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.34, 0.02), faceMat);
      face.position.set(0, 0.32, 0.48);
      g.add(face);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.1, 24), mat.steel);
      foot.position.y = -0.85;
      g.add(foot);
      g.position.set(x, 0.1, 0);
      this.group.add(g);
      const l = textSprite(name, { color: '#8b97a6', worldHeight: 0.19 });
      l.position.set(x, 1.28, 0);
      this.group.add(l);
      return l;
    };
    this.labelAlice = mkBox(-AX - 0.55, 'ALICE');
    this.labelBob = mkBox(AX + 0.55, 'BOB');

    // a taut optical core, not a clothesline
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, AX * 2 + 0.6, 20, 1, false),
      new THREE.MeshPhysicalMaterial({
        color: 0xbfe9ff,
        metalness: 0,
        roughness: 0.1,
        transparent: true,
        opacity: 0.5,
        emissive: new THREE.Color(0x3fe4ff),
        emissiveIntensity: 1.7,
      }),
    );
    core.rotation.z = Math.PI / 2;
    core.position.y = this.AY;
    this.group.add(core);

    for (let i = 0; i < PULSES; i++) {
      const s = glowSprite(0xdff9ff, 0.5, 0.95);
      this.group.add(s);
      this.pulses.push({ sprite: s, t: i / PULSES, basis: Math.random() < 0.5 ? 0 : 1, hit: false });
    }

    // Eve: a clamp on an arm, jaws that close on the fibre
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.0, 10), mat.steel);
    arm.position.y = 0.5;
    this.eve.add(arm);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.2), mat.steel);
    head.position.y = 0.0;
    this.eve.add(head);
    this.jawL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.26, 0.16), mat.copper);
    this.jawL.position.set(-0.12, -0.2, 0);
    this.eve.add(this.jawL);
    this.jawR = this.jawL.clone();
    this.jawR.position.x = 0.12;
    this.eve.add(this.jawR);
    this.eve.position.set(0, 2.9, 0);
    this.group.add(this.eve);

    this.labelEve = textSprite('EVE', { color: '#ff3159', worldHeight: 0.18 });
    this.labelEve.position.set(0.55, 3.1, 0);
    this.labelEve.visible = false;
    this.group.add(this.labelEve);

    this.labelClamp = textSprite('CLAMPED · WAVEFUNCTION COLLAPSED', {
      color: '#ff6b84',
      worldHeight: 0.17,
    });
    this.labelClamp.position.set(0, -0.55, 0);
    this.labelClamp.visible = false;
    this.group.add(this.labelClamp);

    // spark pool
    this.sparkGeo.setAttribute('position', new THREE.BufferAttribute(this.sparkPos, 3));
    this.sparkGeo.setAttribute('aAlpha', new THREE.BufferAttribute(this.sparkAlpha, 1));
    this.sparkPts = new THREE.Points(
      this.sparkGeo,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uColor: { value: new THREE.Color(0xff3159) } },
        vertexShader: `
          attribute float aAlpha;
          varying float vA;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = (0.7 + 1.5 * aAlpha) * (42.0 / max(1.0, -mv.z));
            gl_Position = projectionMatrix * mv;
            vA = aAlpha;
          }`,
        fragmentShader: `
          uniform vec3 uColor;
          varying float vA;
          void main() {
            vec2 d = gl_PointCoord - 0.5;
            if (dot(d, d) > 0.25) discard;
            gl_FragColor = vec4(uColor, vA);
          }`,
      }),
    );
    this.sparkPts.frustumCulled = false;
    this.group.add(this.sparkPts);
  }

  private burst() {
    for (let i = 0; i < SPARKS; i++) {
      const k = this.sparkCursor++ % SPARKS;
      this.sparkPos[k * 3] = (Math.random() - 0.5) * 0.2;
      this.sparkPos[k * 3 + 1] = this.AY + (Math.random() - 0.5) * 0.2;
      this.sparkPos[k * 3 + 2] = (Math.random() - 0.5) * 0.2;
      const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.9, Math.random() - 0.5).normalize();
      const sp = 1.4 + Math.random() * 3.4;
      this.sparkVel[k * 3] = dir.x * sp;
      this.sparkVel[k * 3 + 1] = dir.y * sp;
      this.sparkVel[k * 3 + 2] = dir.z * sp;
      this.sparkLife[k] = 0.7 + Math.random() * 0.8;
    }
  }

  reset() {
    this.eveActive = false;
    this.sent = 0;
    this.errors = 0;
    this.clamped = 0;
    this.sparkLife.fill(0);
  }

  action(id: string) {
    if (id === 'eve') {
      this.eveActive = !this.eveActive;
      this.sent = 0;
      this.errors = 0;
      this.clamped = 0;
      this.eveSince = performance.now();
      if (this.eveActive) this.burst();
    }
    if (id === 'clear') {
      this.sent = 0;
      this.errors = 0;
      this.clamped = 0;
      this.eveSince = performance.now();
    }
  }

  update(_elapsed: number, dt: number) {
    // descend until the jaws sit on the core
    const targetY = this.eveActive ? this.AY + 0.28 : 2.9;
    this.eve.position.y += (targetY - this.eve.position.y) * Math.min(1, dt * 5.5);
    const closed = Math.abs(this.eve.position.y - (this.AY + 0.28)) < 0.06;
    this.jawL.position.x = closed ? -0.06 : -0.13;
    this.jawR.position.x = closed ? 0.06 : 0.13;
    this.labelEve.visible = this.eveActive;
    const face = this.eveActive ? 0xb3122c : 0x2f7d93;
    for (const m of this.faceMats) m.color.setHex(face);
    this.labelClamp.visible = this.eveActive && closed;

    for (const p of this.pulses) {
      const before = p.t;
      p.t += dt * SPEED;
      if (p.t >= 1) {
        p.t -= 1;
        p.basis = Math.random() < 0.5 ? 0 : 1;
        p.hit = false;
        if (this.eveActive) p.hit = true;
      }
      void before;
      const x = -(this.AX + 0.3) + p.t * (this.AX * 2 + 0.6);
      p.sprite.position.set(x, this.AY, 0);
      const m = p.sprite.material as THREE.SpriteMaterial;
      m.color.setHex(
        this.eveActive && p.hit ? 0xff4a6a : p.basis === 0 ? 0x9df4ff : 0xffcf85,
      );
      m.opacity = this.eveActive ? 0.72 : 1;
      m.rotation = this.eveActive && p.hit ? p.t * 22 : 0;
    }

    const alpha = this.sparkGeo.getAttribute('aAlpha') as THREE.BufferAttribute;
    for (let i = 0; i < SPARKS; i++) {
      if (this.sparkLife[i] <= 0) {
        if (alpha.getX(i) !== 0) alpha.setX(i, 0);
        continue;
      }
      this.sparkLife[i] -= dt;
      this.sparkPos[i * 3] += this.sparkVel[i * 3] * dt;
      this.sparkPos[i * 3 + 1] += this.sparkVel[i * 3 + 1] * dt;
      this.sparkPos[i * 3 + 2] += this.sparkVel[i * 3 + 2] * dt;
      this.sparkVel[i * 3 + 1] -= dt * 2.2;
      alpha.setX(i, Math.max(0, this.sparkLife[i]) * 0.9);
    }
    (this.sparkGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    alpha.needsUpdate = true;
    void _elapsed;
  }

  view(): StationView {
    if (this.eveActive && this.eveSince) {
      const rate = PULSES * SPEED;
      const want = Math.floor(((performance.now() - this.eveSince) / 1000) * rate);
      while (this.sent < want) {
        this.sent += 1;
        this.clamped += 1;
        if (Math.random() < 0.25) this.errors += 1;
      }
    }
    const qber = this.sent ? (this.errors / this.sent) * 100 : 0;
    const over = this.sent > 20 && qber > 11;
    return {
      big: {
        value: `${qber.toFixed(1)}%`,
        caption: `qber · ${this.errors} errors in ${this.sent} photons`,
        tone: 'alert',
      },
      status: this.eveActive ? 'INTERCEPTED' : 'CLEAN CHANNEL',
      panel: {
        title: this.eveActive ? 'Eve measurement' : 'Channel',
        rows: [
          { k: 'photons collapsed', v: `${this.clamped}` },
          { k: 'expected qber', v: '25.0%', tone: 'dim' },
          { k: 'abort threshold', v: '11%' },
          {
            k: 'key',
            v: over ? 'DISCARDED' : this.eveActive ? 'AT RISK' : 'KEPT',
            tone: over ? 'alert' : 'hi',
          },
        ],
      },
      note:
        'Eve is wrong about the basis half the time, and when she is wrong the bit flips half of those — 25% of the sifted key. Above about 11% Alice and Bob abort. She cannot read a photon without leaving that trace.',
      actions: [
        {
          id: 'eve',
          label: this.eveActive ? 'Remove Eve' : 'Inject Eve',
          kind: this.eveActive ? 'danger' : 'primary',
          kbd: 'Space',
          pressed: this.eveActive,
        },
        { id: 'clear', label: 'Reset counts' },
      ],
    };
  }

  dispose() {
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.geometry.dispose();
    });
    for (const p of this.pulses) (p.sprite.material as THREE.Material).dispose();
    this.sparkGeo.dispose();
    (this.sparkPts.material as THREE.Material).dispose();
    (this.labelAlice.material as THREE.SpriteMaterial).dispose();
    (this.labelBob.material as THREE.SpriteMaterial).dispose();
    (this.labelEve.material as THREE.SpriteMaterial).dispose();
    (this.labelClamp.material as THREE.SpriteMaterial).dispose();
  }
}

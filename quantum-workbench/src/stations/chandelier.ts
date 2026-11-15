import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { Materials } from '../engine/materials';
import { glowSprite } from '../engine/pick';
import FRIDGE_URL from '../assets/fridge.glb';

export interface Chandelier {
  group: THREE.Group;
  /** 0 = warm (300 K), 1 = cold (15 mK) */
  setCold(cold: number, instant?: boolean): void;
  /** send a microwave packet down the loom; clean === false means it drowns */
  pulse(clean: boolean): void;
  update(elapsed: number, dt: number): void;
  dispose(): void;
}

export const CHANDELIER_HEIGHT = 9.4;

/**
 * The dilution refrigerator.
 *
 * Geometry: "3D Printable Dilution Fridge" by Onri Jay Benally (OJB-Quantum),
 * CC BY 4.0 — https://github.com/OJB-Quantum/QC-Hardware-How-To. Decimated from
 * 577k to ~58k triangles (glTF-Transform simplify + quantize, 578 kB).
 *
 * The source model is stored upside down: measured from the vertex buffer, the
 * widest plate sits at -Y (max radius 0.571 of the bounding box) and the narrow
 * mixing-chamber canister at +Y (0.289). It is rotated 180° about X on load so
 * the 300 K flange hangs at the top and the 15 mK can points down.
 */
export function createChandelier(mat: Materials): Chandelier {
  const group = new THREE.Group();
  const live: Array<{ dispose(): void }> = [];
  const keep = <T extends { dispose(): void }>(x: T): T => {
    live.push(x);
    return x;
  };

  // ------------------------------------------------------------------ gold
  const gold = keep(mat.gold.clone());
  gold.envMapIntensity = 1.05;
  gold.roughness = 0.4;
  gold.clearcoat = 0.12;
  gold.emissive = new THREE.Color(0x2a7f93);
  gold.emissiveIntensity = 0;
  const frost = { value: 0 };
  gold.onBeforeCompile = (shader) => {
    shader.uniforms.uLow = { value: -2.4 };
    shader.uniforms.uHigh = { value: 4.2 };
    shader.uniforms.uFrost = frost;
    shader.vertexShader = 'varying float vWY;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n  vWY = (modelMatrix * vec4(position, 1.0)).y;',
    );
    shader.fragmentShader =
      'varying float vWY;\nuniform float uLow;\nuniform float uHigh;\nuniform float uFrost;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float hT = clamp((vWY - uLow) / (uHigh - uLow), 0.0, 1.0);
         vec3 cGold  = vec3(1.00, 0.660, 0.235);
         vec3 cSteel = vec3(0.640, 0.690, 0.760);
         vec3 cIce   = vec3(0.560, 0.780, 0.980);
         diffuseColor.rgb = mix(cGold, cSteel, smoothstep(0.93, 1.0, hT));
         diffuseColor.rgb = mix(diffuseColor.rgb, cIce, uFrost * 0.18);`,
      );
  };
  gold.customProgramCacheKey = () => 'fridge-tint';

  // ------------------------------------------------------------------ model
  let topY = CHANDELIER_HEIGHT / 2;
  let botY = -CHANDELIER_HEIGHT / 2;
  let modelLoaded = false;

  const loader = new GLTFLoader();
  loader.load(
    FRIDGE_URL,
    (gltf) => {
      const root = gltf.scene;
      // the source is stored head-down — flip it before anything is measured
      root.rotation.x = Math.PI;
      root.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(root);
      const size = box.getSize(new THREE.Vector3());
      const s = CHANDELIER_HEIGHT / Math.max(size.y, 0.001);
      root.scale.setScalar(s);
      root.updateMatrixWorld(true);

      const box2 = new THREE.Box3().setFromObject(root);
      const c = box2.getCenter(new THREE.Vector3());
      root.position.sub(c);
      topY = box2.max.y - c.y;
      botY = box2.min.y - c.y;

      root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          // the source OBJ carries no normals — without them every face shades
          // off one constant normal and the metal reads as matte plastic
          const g = m.geometry as THREE.BufferGeometry;
          if (!g.getAttribute('normal')) {
            const ng = g.index ? g.toNonIndexed() : g;
            ng.computeVertexNormals();
            m.geometry = ng;
            if (ng !== g) g.dispose();
          }
          m.material = gold;
          m.castShadow = false;
          m.receiveShadow = false;
        }
      });
      group.add(root);
      modelLoaded = true;
      coreLight.position.y = botY + 0.42;
      core.position.y = botY + 0.34;
    },
    undefined,
    (err) => console.error('fridge model failed to load', err),
  );

  // ------------------------------------------------------------------ chip core
  const core = glowSprite(0x3fe4ff, 1.6, 0);
  core.position.y = botY + 0.34;
  core.visible = false;
  group.add(core);

  const coreLight = new THREE.PointLight(0x3fe4ff, 0, 3.4);
  coreLight.position.y = botY + 0.42;
  group.add(coreLight);

  // ------------------------------------------------------------------ boil-off
  // Helium boil-off at room temperature: bubbles that rise past the stages and
  // wrap. At 15 mK there is nothing left to rise, which is the point of the
  // cooling ladder — the screen goes silent, not just colder.
  const N = 820;
  const pgeo = keep(new THREE.BufferGeometry());
  const pos = new Float32Array(N * 3);
  const seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 1.1 + Math.random() * 2.6;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = Math.random() * 9.6;
    pos[i * 3 + 2] = Math.sin(a) * r;
    seed[i] = Math.random();
  }
  pgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pgeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));

  const pmat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uHeat: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aSeed;
        uniform float uTime; uniform float uHeat;
        varying float vA;
        void main() {
          vec3 p = position;
          float s = aSeed * 6.2831;
          // rise, wrap, and drift sideways as it climbs
          p.y = -4.9 + mod(p.y + 4.9 + uTime * (0.5 + aSeed * 0.9) * uHeat, 9.8);
          p.x += sin(uTime * 1.4 + s * 5.0) * 0.22 * uHeat;
          p.z += cos(uTime * 1.2 + s * 7.0) * 0.22 * uHeat;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (0.6 + 1.7 * uHeat) * (64.0 / max(1.0, -mv.z));
          gl_Position = projectionMatrix * mv;
          vA = (0.02 + 0.30 * uHeat) * (0.3 + 0.7 * aSeed);
        }`,
      fragmentShader: `
        varying float vA;
        void main() {
          vec2 d = gl_PointCoord - 0.5;
          float r = dot(d, d);
          if (r > 0.25) discard;
          float edge = smoothstep(0.25, 0.16, r) - smoothstep(0.13, 0.0, r) * 0.55;
          gl_FragColor = vec4(1.0, 0.62 + 0.18 * (1.0 - r * 4.0), 0.30, edge * vA);
        }`,
    }),
  );
  const shimmer = new THREE.Points(pgeo, pmat);
  group.add(shimmer);

  // warm haze at room temperature
  const haze = [glowSprite(0xff6a2a, 7.5, 0), glowSprite(0xff9a3c, 5.5, 0)];
  haze[0].position.set(0.6, 1.2, -1.2);
  haze[1].position.set(-0.9, -1.4, 0.8);
  haze.forEach((h) => group.add(h));

  // cryogenic mist that rolls in as the stages cool
  const mist = [
    glowSprite(0x8fd8ff, 8.5, 0),
    glowSprite(0xbfeaff, 6.5, 0),
    glowSprite(0x6fc6f2, 5.0, 0),
  ];
  mist[0].position.set(-0.4, -2.6, 0.4);
  mist[1].position.set(0.7, -3.4, -0.6);
  mist[2].position.set(0.2, -1.2, 1.0);
  mist.forEach((m) => group.add(m));

  // ------------------------------------------------------------------ pulse packet + shockwave
  const drownN = 220;
  const drownPos = new Float32Array(drownN * 3);
  const drownVel = new Float32Array(drownN * 3);
  const drownLife = new Float32Array(drownN);
  const drownGeo = keep(new THREE.BufferGeometry());
  drownGeo.setAttribute('position', new THREE.BufferAttribute(drownPos, 3));
  drownGeo.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(drownN), 1));
  const drownPts = new THREE.Points(
    drownGeo,
    keep(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uColor: { value: new THREE.Color(0xff3b2f) } },
        vertexShader: `
          attribute float aAlpha;
          varying float vA;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = (1.0 + 3.0 * aAlpha) * (78.0 / max(1.0, -mv.z));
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
    ),
  );
  drownPts.frustumCulled = false;
  group.add(drownPts);

  const packet = glowSprite(0xdff9ff, 1.0, 0);
  group.add(packet);
  const packetLight = new THREE.PointLight(0xbfefff, 0, 4);
  group.add(packetLight);
  let pulseT = -1;
  let pulseClean = true;

  const ringGeo = keep(new THREE.RingGeometry(0.55, 0.62, 64));
  const ringMat = keep(
    new THREE.MeshBasicMaterial({
      color: 0x9df4ff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
  );
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = botY + 0.4;
  group.add(ring);

  const ring2Mat = ringMat.clone();
  ring2Mat.color.setHex(0x39ff14);
  const ring2 = new THREE.Mesh(ringGeo, ring2Mat);
  ring2.rotation.x = -Math.PI / 2;
  ring2.position.y = botY + 0.4;
  group.add(ring2);

  // ------------------------------------------------------------------ api
  let cold = 0;
  let target = 0;

  const setCold = (v: number, instant = false) => {
    target = Math.min(1, Math.max(0, v));
    if (instant) cold = target;
  };

  const pulse = (clean: boolean) => {
    pulseT = 0;
    pulseClean = clean;
    if (!clean) {
      // it never gets past the hot stages: a burst of thermal noise eats it
      const y = THREE.MathUtils.lerp(topY, botY, 0.42);
      for (let i = 0; i < drownN; i++) {
        drownPos[i * 3] = (Math.random() - 0.5) * 0.9;
        drownPos[i * 3 + 1] = y + (Math.random() - 0.5) * 0.5;
        drownPos[i * 3 + 2] = (Math.random() - 0.5) * 0.9;
        const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5)
          .normalize()
          .multiplyScalar(0.6 + Math.random() * 2.2);
        drownVel[i * 3] = v.x;
        drownVel[i * 3 + 1] = v.y;
        drownVel[i * 3 + 2] = v.z;
        drownLife[i] = 0.9 + Math.random() * 0.9;
      }
    }
  };

  const update = (elapsed: number, dt: number) => {
    cold += (target - cold) * Math.min(1, dt * 2.2);

    const heat = Math.pow(1 - cold, 0.75);
    (pmat.uniforms.uHeat as { value: number }).value = heat;
    (pmat.uniforms.uTime as { value: number }).value = elapsed;
    frost.value = cold;

    gold.emissiveIntensity = cold * 0.12;

    (mist[0].material as THREE.SpriteMaterial).opacity = cold * 0.16;
    (mist[1].material as THREE.SpriteMaterial).opacity = cold * 0.12;
    (mist[2].material as THREE.SpriteMaterial).opacity = cold * 0.09;
    mist[0].scale.setScalar(8.5 + Math.sin(elapsed * 0.5) * 0.6);
    mist[1].scale.setScalar(6.5 + Math.cos(elapsed * 0.7) * 0.5);

    (haze[0].material as THREE.SpriteMaterial).opacity = heat * 0.13;
    (haze[1].material as THREE.SpriteMaterial).opacity = heat * 0.09;
    haze[0].scale.setScalar(7.5 + Math.sin(elapsed * 0.7) * 0.5);
    haze[1].scale.setScalar(5.5 + Math.cos(elapsed * 0.9) * 0.4);

    core.visible = modelLoaded && cold > 0.02;
    (core.material as THREE.SpriteMaterial).opacity = cold * 0.9;
    core.scale.setScalar(1.3 + Math.sin(elapsed * 2.2) * 0.07 * cold);
    coreLight.intensity = cold * 2.4;

    if (pulseT >= 0) {
      pulseT += dt / 1.6;
      const limit = pulseClean ? 1 : 0.44;
      const t = Math.min(limit, pulseT);
      const y = THREE.MathUtils.lerp(topY, botY + 0.4, t * t * 0.45 + t * 0.55);
      packet.position.set(0, y, 0);
      packetLight.position.set(0, y, 0);
      const a = Math.sin(Math.min(1, t * 1.02) * Math.PI);
      (packet.material as THREE.SpriteMaterial).opacity = a * (pulseClean ? 1.0 : 0.55);
      packetLight.intensity = a * (pulseClean ? 4.0 : 1.2);

      // a drowned pulse never reaches the chip, so there is no shockwave
      if (!pulseClean && pulseT > 0.44) {
        (packet.material as THREE.SpriteMaterial).opacity = 0;
        packetLight.intensity = 0;
        ringMat.opacity = 0;
        ring2Mat.opacity = 0;
        if (pulseT > 1.9) pulseT = -1;
      }

      // shockwave opens at the mixing chamber when the pulse lands
      if (pulseClean && t > 0.9) {
        const k = Math.max(0, (t - 0.9) / 0.1);
        ring.scale.setScalar(1 + k * 7);
        ringMat.opacity = Math.max(0, 0.9 * (1 - k));
        const k2 = Math.max(0, (t - 0.94) / 0.06);
        ring2.scale.setScalar(1 + k2 * 11);
        ring2Mat.opacity = Math.max(0, 0.8 * (1 - k2));
      } else {
        ringMat.opacity = 0;
        ring2Mat.opacity = 0;
        ring.scale.setScalar(1);
        ring2.scale.setScalar(1);
      }

      if (pulseT > 2.4) {
        pulseT = -1;
        (packet.material as THREE.SpriteMaterial).opacity = 0;
        packetLight.intensity = 0;
        ringMat.opacity = 0;
        ring2Mat.opacity = 0;
      }
    }
  };

  const dispose = () => {
    live.forEach((d) => d.dispose());
    (core.material as THREE.Material).dispose();
    (packet.material as THREE.Material).dispose();
    haze.forEach((h) => (h.material as THREE.Material).dispose());
    mist.forEach((m) => (m.material as THREE.Material).dispose());
    drownGeo.dispose();
    group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.geometry?.dispose();
    });
  };

  return { group, setCold, pulse, update, dispose };
}

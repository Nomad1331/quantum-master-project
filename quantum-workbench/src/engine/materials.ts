import * as THREE from 'three';

/**
 * One material vocabulary for every station. Reused, never cloned per mesh
 * unless a station needs its own opacity — instancing depends on sharing.
 */
export const PALETTE = {
  ground: 0x07080a,
  quantum: 0x3fe4ff,
  thermal: 0xffae3b,
  alert: 0xff3159,
  ink: 0xf3f6f9,
};

export interface Materials {
  gold: THREE.MeshPhysicalMaterial;
  goldDark: THREE.MeshPhysicalMaterial;
  brass: THREE.MeshPhysicalMaterial;
  steel: THREE.MeshPhysicalMaterial;
  copper: THREE.MeshPhysicalMaterial;
  silicon: THREE.MeshPhysicalMaterial;
  ceramic: THREE.MeshPhysicalMaterial;
  inert: THREE.MeshStandardMaterial;
  emitQuantum: THREE.MeshBasicMaterial;
  emitThermal: THREE.MeshBasicMaterial;
  emitAlert: THREE.MeshBasicMaterial;
  emitWhite: THREE.MeshBasicMaterial;
  wire: THREE.LineBasicMaterial;
  wireDim: THREE.LineBasicMaterial;
  wireThermal: THREE.LineBasicMaterial;
  wireAlert: THREE.LineBasicMaterial;
  dispose(): void;
}

export function createMaterials(): Materials {
  const gold = new THREE.MeshPhysicalMaterial({
    color: 0xffcf85,
    metalness: 1,
    roughness: 0.16,
    envMapIntensity: 1.9,
    clearcoat: 0.35,
    clearcoatRoughness: 0.24,
  });

  const goldDark = new THREE.MeshPhysicalMaterial({
    color: 0xc79a4e,
    metalness: 1,
    roughness: 0.42,
    envMapIntensity: 1.1,
  });

  const brass = new THREE.MeshPhysicalMaterial({
    color: 0xd8b071,
    metalness: 1,
    roughness: 0.3,
    envMapIntensity: 1.2,
  });

  const steel = new THREE.MeshPhysicalMaterial({
    color: 0x9aa4b1,
    metalness: 1,
    roughness: 0.33,
    envMapIntensity: 0.95,
  });

  const copper = new THREE.MeshPhysicalMaterial({
    color: 0xc97a4c,
    metalness: 1,
    roughness: 0.3,
    envMapIntensity: 1.15,
  });

  const silicon = new THREE.MeshPhysicalMaterial({
    color: 0x0b0e13,
    metalness: 0.55,
    roughness: 0.24,
    envMapIntensity: 0.85,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  });

  const ceramic = new THREE.MeshPhysicalMaterial({
    color: 0x1a1e26,
    metalness: 0.1,
    roughness: 0.65,
    envMapIntensity: 0.5,
  });

  const inert = new THREE.MeshStandardMaterial({ color: 0x2a3038, metalness: 0.2, roughness: 0.8 });

  const emitQuantum = new THREE.MeshBasicMaterial({ color: 0x9df4ff });
  const emitThermal = new THREE.MeshBasicMaterial({ color: 0xffc466 });
  const emitAlert = new THREE.MeshBasicMaterial({ color: 0xff5d7c });
  const emitWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const wire = new THREE.LineBasicMaterial({ color: 0x3fe4ff, transparent: true, opacity: 0.55 });
  const wireDim = new THREE.LineBasicMaterial({ color: 0x8b97a6, transparent: true, opacity: 0.22 });
  const wireThermal = new THREE.LineBasicMaterial({ color: 0xffae3b, transparent: true, opacity: 0.8 });
  const wireAlert = new THREE.LineBasicMaterial({ color: 0xff3159, transparent: true, opacity: 0.9 });

  const all: THREE.Material[] = [
    gold, goldDark, brass, steel, copper, silicon, ceramic, inert,
    emitQuantum, emitThermal, emitAlert, emitWhite, wire, wireDim, wireThermal, wireAlert,
  ];

  return {
    gold, goldDark, brass, steel, copper, silicon, ceramic, inert,
    emitQuantum, emitThermal, emitAlert, emitWhite,
    wire, wireDim, wireThermal, wireAlert,
    dispose: () => all.forEach((m) => m.dispose()),
  };
}

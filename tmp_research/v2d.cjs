const fs=require('fs');
// ---- chandelier: everything freezes at 15 mK, mist rolls in, shockwave is a ring pair
let c=fs.readFileSync('src/stations/chandelier.ts','utf8');
c=c.replace("          p.y = -4.9 + mod(p.y + 4.9 + uTime * (0.5 + aSeed * 0.9), 9.8);",
            "          p.y = -4.9 + mod(p.y + 4.9 + uTime * (0.5 + aSeed * 0.9) * uHeat, 9.8);");
c=c.replace("          p.x += sin(uTime * 1.4 + s * 5.0) * 0.22 * uHeat;\n          p.z += cos(uTime * 1.2 + s * 7.0) * 0.22 * uHeat;",
            "          p.x += sin(uTime * 1.4 + s * 5.0) * 0.22 * uHeat;\n          p.z += cos(uTime * 1.2 + s * 7.0) * 0.22 * uHeat;");

// cryogenic mist
c=c.replace(`  // warm haze at room temperature
  const haze = [glowSprite(0xff6a2a, 7.5, 0), glowSprite(0xff9a3c, 5.5, 0)];
  haze[0].position.set(0.6, 1.2, -1.2);
  haze[1].position.set(-0.9, -1.4, 0.8);
  haze.forEach((h) => group.add(h));`,
`  // warm haze at room temperature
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
  mist.forEach((m) => group.add(m));`);

c=c.replace(`    (haze[0].material as THREE.SpriteMaterial).opacity = heat * 0.13;`,
`    (mist[0].material as THREE.SpriteMaterial).opacity = cold * 0.16;
    (mist[1].material as THREE.SpriteMaterial).opacity = cold * 0.12;
    (mist[2].material as THREE.SpriteMaterial).opacity = cold * 0.09;
    mist[0].scale.setScalar(8.5 + Math.sin(elapsed * 0.5) * 0.6);
    mist[1].scale.setScalar(6.5 + Math.cos(elapsed * 0.7) * 0.5);

    (haze[0].material as THREE.SpriteMaterial).opacity = heat * 0.13;`);

// second, wider shockwave ring
c=c.replace(`  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = botY + 0.4;
  group.add(ring);`,
`  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = botY + 0.4;
  group.add(ring);

  const ring2Mat = ringMat.clone();
  ring2Mat.color.setHex(0x39ff14);
  const ring2 = new THREE.Mesh(ringGeo, ring2Mat);
  ring2.rotation.x = -Math.PI / 2;
  ring2.position.y = botY + 0.4;
  group.add(ring2);`);

c=c.replace(`      if (t > 0.92) {
        const k = (t - 0.92) / 0.08;
        ring.scale.setScalar(1 + pulseT * 5.5);
        ringMat.opacity = Math.max(0, 0.75 * (1 - k));
      } else {
        ringMat.opacity = 0;
        ring.scale.setScalar(1);
      }`,
`      if (t > 0.9) {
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
      }`);
c=c.replace(`        ringMat.opacity = 0;
      }`, `        ringMat.opacity = 0;
        ring2Mat.opacity = 0;
      }`);
c=c.replace("    haze.forEach((h) => (h.material as THREE.Material).dispose());",
            "    haze.forEach((h) => (h.material as THREE.Material).dispose());\n    mist.forEach((m) => (m.material as THREE.Material).dispose());");
fs.writeFileSync('src/stations/chandelier.ts',c);

// ---- stream cipher: the plaintext the brief asked for
let s=fs.readFileSync('src/stations/StreamCipher.ts','utf8');
s=s.replace("'COMMAND AUTHORIZATION GRANTED'","'Nomad Labs SECURE CHANNEL'");
s=s.replace("v: '#@!&*91%X?4$K'","v: '&*#@!^%892'");
fs.writeFileSync('src/stations/StreamCipher.ts',s);
console.log('ok');

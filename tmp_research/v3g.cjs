const fs=require('fs');

// ---- QKD: the two terminals light red under interception
let e=fs.readFileSync('src/stations/Eavesdropper.ts','utf8');
e=e.replace("  private labelAlice: THREE.Sprite;","  private faceMats: THREE.MeshBasicMaterial[] = [];\n  private labelAlice: THREE.Sprite;");
e=e.replace("      const faceMat = new THREE.MeshBasicMaterial({ color: 0x2f7d93, toneMapped: false });",
            "      const faceMat = new THREE.MeshBasicMaterial({ color: 0x2f7d93, toneMapped: false });\n      this.faceMats.push(faceMat);");
e=e.replace("    this.labelEve.visible = this.eveActive;",
            "    this.labelEve.visible = this.eveActive;\n    const face = this.eveActive ? 0xb3122c : 0x2f7d93;\n    for (const m of this.faceMats) m.color.setHex(face);");
fs.writeFileSync('src/stations/Eavesdropper.ts',e);

// ---- chandelier: a pulse that can die on the way down
let c=fs.readFileSync('src/stations/chandelier.ts','utf8');
c=c.replace("  /** send a microwave packet down the loom */\n  pulse(): void;",
            "  /** send a microwave packet down the loom; clean === false means it drowns */\n  pulse(clean: boolean): void;");

c=c.replace("  let pulseT = -1;","  let pulseT = -1;\n  let pulseClean = true;");

// red burst for the drowned pulse
c=c.replace("  const packet = glowSprite(0xdff9ff, 1.0, 0);",
`  const drownN = 220;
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
        vertexShader: \`
          attribute float aAlpha;
          varying float vA;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = (1.0 + 3.0 * aAlpha) * (78.0 / max(1.0, -mv.z));
            gl_Position = projectionMatrix * mv;
            vA = aAlpha;
          }\`,
        fragmentShader: \`
          uniform vec3 uColor;
          varying float vA;
          void main() {
            vec2 d = gl_PointCoord - 0.5;
            if (dot(d, d) > 0.25) discard;
            gl_FragColor = vec4(uColor, vA);
          }\`,
      }),
    ),
  );
  drownPts.frustumCulled = false;
  group.add(drownPts);

  const packet = glowSprite(0xdff9ff, 1.0, 0);`);

c=c.replace("  const pulse = () => {\n    pulseT = 0;\n  };",
`  const pulse = (clean: boolean) => {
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
  };`);

c=c.replace(`    if (pulseT >= 0) {
      pulseT += dt / 1.6;
      const t = Math.min(1, pulseT);
      const y = THREE.MathUtils.lerp(topY, botY + 0.4, t * t * 0.45 + t * 0.55);`,
`    if (pulseT >= 0) {
      pulseT += dt / 1.6;
      const limit = pulseClean ? 1 : 0.44;
      const t = Math.min(limit, pulseT);
      const y = THREE.MathUtils.lerp(topY, botY + 0.4, t * t * 0.45 + t * 0.55);`);

c=c.replace(`      const a = Math.sin(Math.min(1, t * 1.02) * Math.PI);
      (packet.material as THREE.SpriteMaterial).opacity = a * 1.0;
      packetLight.intensity = a * 4.0;`,
`      const a = Math.sin(Math.min(1, t * 1.02) * Math.PI);
      (packet.material as THREE.SpriteMaterial).opacity = a * (pulseClean ? 1.0 : 0.55);
      packetLight.intensity = a * (pulseClean ? 4.0 : 1.2);`);

c=c.replace(`      // shockwave opens at the mixing chamber when the pulse lands
      if (t > 0.9) {`,
`      // a drowned pulse never reaches the chip, so there is no shockwave
      if (!pulseClean && pulseT > 0.44) {
        (packet.material as THREE.SpriteMaterial).opacity = 0;
        packetLight.intensity = 0;
        ringMat.opacity = 0;
        ring2Mat.opacity = 0;
        if (pulseT > 1.9) pulseT = -1;
      }

      // shockwave opens at the mixing chamber when the pulse lands
      if (pulseClean && t > 0.9) {`);

c=c.replace(`    // dust
    const alpha`, `    // thermal-noise burst
    const adv = drownGeo.getAttribute('aAlpha') as THREE.BufferAttribute;
    for (let i = 0; i < drownN; i++) {
      if (drownLife[i] <= 0) {
        if (adv.getX(i) !== 0) adv.setX(i, 0);
        continue;
      }
      drownLife[i] -= dt;
      drownPos[i * 3] += drownVel[i * 3] * dt;
      drownPos[i * 3 + 1] += drownVel[i * 3 + 1] * dt;
      drownPos[i * 3 + 2] += drownVel[i * 3 + 2] * dt;
      adv.setX(i, Math.max(0, drownLife[i]));
    }
    (drownGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    adv.needsUpdate = true;

    // dust
    const alpha`);

c=c.replace("    group.traverse((o) => {\n      const m = o as THREE.Mesh;\n      if (m.isMesh) m.geometry?.dispose();\n    });",
            "    drownGeo.dispose();\n    group.traverse((o) => {\n      const m = o as THREE.Mesh;\n      if (m.isMesh) m.geometry?.dispose();\n    });");
fs.writeFileSync('src/stations/chandelier.ts',c);
console.log('ok');

const fs=require('fs');
let o=fs.readFileSync('src/stations/OneQubit.ts','utf8');
// centre the drawing and pre-rotate so the cap UVs show it upright
o=o.replace(`  g.font = '700 250px "IBM Plex Sans", "Segoe UI", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = 'rgba(56,36,8,0.9)';
  g.fillText(digit, s / 2, s * 0.47);
  g.fillStyle = 'rgba(255,240,205,0.35)';
  g.fillText(digit, s / 2 + 2, s * 0.47 + 3);

  g.font = '500 34px "IBM Plex Mono", monospace';
  g.fillStyle = 'rgba(56,36,8,0.85)';
  g.fillText(sub, s / 2, s * 0.755);`,
`  g.save();
  g.translate(s / 2, s / 2);
  g.rotate(-Math.PI / 2);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '700 300px "IBM Plex Sans", "Segoe UI", sans-serif';
  g.fillStyle = 'rgba(52,32,6,0.92)';
  g.fillText(digit, 0, 0);
  g.fillStyle = 'rgba(255,240,205,0.3)';
  g.fillText(digit, 3, 4);
  g.restore();
  void sub;`);
o=o.replace("this.coin.position.set(3.35, 0.15, 0.2);","this.coin.position.set(2.75, -0.1, 0.7);");
o=o.replace("new THREE.CylinderGeometry(0.82, 0.82, 0.075, 72, 1)","new THREE.CylinderGeometry(0.72, 0.72, 0.07, 72, 1)");
o=o.replace("this.coin.position.y = 0.15 + this.coinLift;","this.coin.position.y = -0.1 + this.coinLift;");
fs.writeFileSync('src/stations/OneQubit.ts',o);

let c=fs.readFileSync('src/stations/chandelier.ts','utf8');
c=c.replace("          gl_PointSize = (0.5 + 1.0 * uHeat) * (52.0 / max(1.0, -mv.z));",
            "          gl_PointSize = (0.6 + 1.7 * uHeat) * (64.0 / max(1.0, -mv.z));");
c=c.replace("          vA = (0.015 + 0.20 * uHeat) * (0.3 + 0.7 * aSeed);",
            "          vA = (0.02 + 0.30 * uHeat) * (0.3 + 0.7 * aSeed);");
c=c.replace("  const N = 620;","  const N = 820;");
fs.writeFileSync('src/stations/chandelier.ts',c);
console.log('ok');

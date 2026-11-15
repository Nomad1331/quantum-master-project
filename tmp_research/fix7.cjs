const fs=require('fs');
let s=fs.readFileSync('src/stations/StreamCipher.ts','utf8');
s=s.replace("  private label: THREE.Sprite;","  private label: THREE.Sprite;\n  private labels: THREE.Sprite[] = [];");
s=s.replace("pos: [0.5, 4.4, 7.9],","pos: [0.1, 1.3, 7.4],");
s=s.replace("look: [0, 0.35, 0],","look: [0, 0.15, 0],");
s=s.replace("fov: 33,","fov: 34,");
// tap line opacity is now on a per-station material
s=s.replace("(l.material as THREE.LineBasicMaterial).opacity = this.solved ? 0.95 : 0.16;","(l.material as THREE.LineBasicMaterial).opacity = this.solved ? 0.95 : 0.2;");
s=s.replace("    (this.label.material as THREE.SpriteMaterial).dispose();","    for (const l of this.labels) (l.material as THREE.SpriteMaterial).dispose();\n    (this.label.material as THREE.SpriteMaterial).dispose();");
fs.writeFileSync('src/stations/StreamCipher.ts',s);
console.log('ok');

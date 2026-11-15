const fs=require('fs');
const fix=(p,pairs)=>{let s=fs.readFileSync(p,'utf8');for(const [a,b] of pairs) s=s.split(a).join(b);fs.writeFileSync(p,s);};
fix('src/stations/Close.ts',[['if ((o as THREE.Line).isLine) o.geometry.dispose();','{ const l = o as THREE.Line; if (l.isLine) l.geometry.dispose(); }']]);
fix('src/stations/StreamCipher.ts',[['if ((o as THREE.Line).isLine) o.geometry.dispose();','{ const l = o as THREE.Line; if (l.isLine) l.geometry.dispose(); }']]);
fix('src/stations/HeavyHex.ts',[['  private hop = 0;\r\n',''],['  private hop = 0;\n','']]);
fix('src/stations/Trojan.ts',[['  action(id: string) {','  action(id: string): void {']]);
console.log('ok');

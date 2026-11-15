const fs=require('fs');
let c=fs.readFileSync('src/styles.css','utf8');
c=c.replace(`.credit {
  position: absolute;
  right: var(--gutter);
  bottom: 14px;
  margin: 0;
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.04em;
  color: #4a5361;
  max-width: 46ch;
  text-align: right;
  line-height: 1.5;
}`,
`.credit {
  position: absolute;
  left: var(--gutter);
  bottom: 16px;
  margin: 0;
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.04em;
  color: #5b6575;
  max-width: 60ch;
  text-align: left;
  line-height: 1.5;
}`);
fs.writeFileSync('src/styles.css',c);

let h=fs.readFileSync('src/shell/Chrome.tsx','utf8');
h=h.replace('      <p className="credit">','      <p className="credit" style={{ position: \'static\', marginTop: 22 }}>');
fs.writeFileSync('src/shell/Chrome.tsx',h);

let s=fs.readFileSync('src/stations/Standby.ts','utf8');
s=s.replace("pos: [1.0, 1.2, 19.0],","pos: [1.0, 1.0, 19.6],");
s=s.replace("look: [0, 0.55, 0],","look: [0, 0.3, 0],");
fs.writeFileSync('src/stations/Standby.ts',s);

let e=fs.readFileSync('src/engine/Engine.ts','utf8');
e=e.replace("this.renderer.toneMappingExposure = 1.05;","this.renderer.toneMappingExposure = 1.12;");
fs.writeFileSync('src/engine/Engine.ts',e);
console.log('ok');

const fs=require('fs');
// ---- Close: lower the curve so the 98.2 point is inside frame
let c=fs.readFileSync('src/stations/Close.ts','utf8');
c=c.replace("pos: [0.4, 1.4, 9.2],","pos: [0.4, 1.5, 9.6],");
c=c.replace("look: [0, 0.9, 0],","look: [0, 0.7, 0],");
c=c.replace("const y = (f: number) => (f - 50) * 0.075;","const y = (f: number) => (f - 55) * 0.062;\n    const axisY = -1.25;");
c=c.replace("nl.position.set(pts[i].x, y(50) - 0.32, 0);","nl.position.set(pts[i].x, axisY, 0);");
c=c.replace("cap.position.set(0, y(50) - 0.62, 0);","cap.position.set(0, axisY - 0.34, 0);");
c=c.replace("textSprite(`${p.n}Q`, { color: '#6b7686', worldHeight: 0.15 })","textSprite(`N=${p.n}`, { color: '#6b7686', worldHeight: 0.15 })");
c=c.replace("l.position.set(pts[i].x, pts[i].y + 0.26, 0);","l.position.set(pts[i].x, pts[i].y + 0.3, 0);");
fs.writeFileSync('src/stations/Close.ts',c);

// ---- StreamCipher: pull the camera back and darken the plate
let s=fs.readFileSync('src/stations/StreamCipher.ts','utf8');
s=s.replace("pos: [0.4, 2.6, 6.6],","pos: [0.5, 4.4, 7.9],");
s=s.replace("look: [0, 0.25, 0],","look: [0, 0.35, 0],");
s=s.replace("fov: 34,","fov: 33,");
s=s.replace("const plate = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.14, 2.4), mat.silicon);",
 "const plateMat = new THREE.MeshPhysicalMaterial({ color: 0x0a0d13, metalness: 0.4, roughness: 0.5, envMapIntensity: 0.4 });\n    const plate = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.14, 2.4), plateMat);");
s=s.replace("this.label.position.set(0, 0.1, 1.35);","this.label.position.set(0, 0.05, 1.45);");
fs.writeFileSync('src/stations/StreamCipher.ts',s);
console.log('ok');

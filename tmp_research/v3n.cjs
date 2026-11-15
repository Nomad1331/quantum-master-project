const fs=require('fs');
let c=fs.readFileSync('src/stations/Cryostat.ts','utf8');
c=c.replace("    this.inset.scale.setScalar(1.45);","    this.inset.scale.setScalar(1.45);\n    // the chip lies flat on the wafer; tilt the inset so it presents to the room\n    this.inset.rotation.x = -0.95;");
fs.writeFileSync('src/stations/Cryostat.ts',c);
console.log('ok');

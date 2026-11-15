const fs=require('fs');
let a=fs.readFileSync('src/stations/AnswerSpace.ts','utf8');
a=a.replace("        col.setRGB(0.28, 1.0, 0.24).multiplyScalar(2.6);","        col.setRGB(0.16, 1.0, 0.14).multiplyScalar(1.25);");
a=a.replace("        col.setRGB(0.28, 1.0, 0.24).multiplyScalar(1.5);","        col.setRGB(0.16, 1.0, 0.14).multiplyScalar(1.15);");
fs.writeFileSync('src/stations/AnswerSpace.ts',a);
console.log('ok');

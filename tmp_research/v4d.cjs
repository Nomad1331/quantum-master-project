const fs=require('fs');
let a=fs.readFileSync('src/stations/AnswerSpace.ts','utf8');
a=a.replace("      const half = (lane.dims[0] * lane.gap) / 2;\n","");
fs.writeFileSync('src/stations/AnswerSpace.ts',a);
console.log('ok');

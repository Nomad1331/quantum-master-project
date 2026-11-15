const fs=require('fs');

// ---- beats: drop beat 09
let b=fs.readFileSync('src/script/beats.ts','utf8');
const startIdx=b.indexOf("  {\n    id: 'close',");
if(startIdx<0){ console.log('CLOSE NOT FOUND'); }
else {
  const endIdx=b.indexOf("  },\n];",startIdx);
  b=b.slice(0,startIdx)+b.slice(endIdx+4);
  fs.writeFileSync('src/script/beats.ts',b);
  console.log('close beat removed');
}

// ---- registry: drop close
let i=fs.readFileSync('src/stations/index.ts','utf8');
i=i.replace("import { Close } from './Close';\n","");
i=i.replace("  close: (e) => new Close(e),\n","");
fs.writeFileSync('src/stations/index.ts',i);

// ---- App: R resets orbit too; render DataPanel
let a=fs.readFileSync('src/App.tsx','utf8');
a=a.replace("      if (k === 'r' || k === 'R') {\n        engineRef.current?.current?.reset?.();\n        return;\n      }",
            "      if (k === 'r' || k === 'R') {\n        engineRef.current?.resetOrbit();\n        engineRef.current?.current?.reset?.();\n        return;\n      }");
a=a.replace("  CueCard,\n  Hero,","  CueCard,\n  DataPanel,\n  Hero,");
a=a.replace("            <Readout view={view} />","            <Readout view={view} />\n            <DataPanel view={view} />");
fs.writeFileSync('src/App.tsx',a);
console.log('ok');

const fs=require('fs');
let c=fs.readFileSync('src/stations/Cliff.ts','utf8');
c=c.replace(`      note:
        'Our decoherence model fitted to Eagle r3 calibration, not a live queue: ibm_brisbane was retired in November 2025. The ideal line is AerSimulator.',`,
`      note: 'Noise model fitted to Eagle r3 calibration \u2014 not a live queue. ibm_brisbane was retired in Nov 2025.',`);
fs.writeFileSync('src/stations/Cliff.ts',c);

let o=fs.readFileSync('src/stations/OneQubit.ts','utf8');
o=o.replace("  g.rotate(-Math.PI / 2);","  g.rotate(Math.PI / 2);");
o=o.replace("this.coin.position.set(2.75, -0.1, 0.7);","this.coin.position.set(2.5, -0.05, 0.55);");
o=o.replace("this.coin.position.y = -0.1 + this.coinLift;","this.coin.position.y = -0.05 + this.coinLift;");
fs.writeFileSync('src/stations/OneQubit.ts',o);
console.log('ok');

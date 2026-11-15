const fs=require('fs');
let c=fs.readFileSync('src/stations/Cliff.ts','utf8');

const oldChart = c.slice(c.indexOf('      chart: {'), c.indexOf('      note:', c.indexOf('      chart: {')));
const newChart = [
'      chart: {',
'        title: \'Ground-truth fidelity\',',
'        caption: \'1,024 shots per tier\',',
'        min: 50,',
'        max: 100,',
'        labels: TIERS.map((x) => x.n + \'q\'),',
'        measured: TIERS.map((x) => x.fid),',
'        ideal: TIERS.map(() => 100),',
'        active: Math.max(0, TIERS.findIndex((x) => x.n === this.tier)),',
'        activeSeries: this.mode === \'ideal\' ? \'ideal\' : \'measured\',',
'      },',
''].join('\n');
c = c.replace(oldChart, newChart);

c=c.replace(`      if (o > 0.03) {
        const j = i * 6;`,
`      if (o > 0.02) {
        const j = draw * 3;`);
c=c.replace("        this.tetherPos[j + 5] = p.z + o * 0.18;\n        draw += 2;",
            "        this.tetherPos[j + 5] = p.z + o * 0.18;\n        draw += 2;");
fs.writeFileSync('src/stations/Cliff.ts',c);
console.log(c.includes("TIERS.map((x) => x.n + 'q')")?'chart ok':'CHART FAIL');
console.log(c.includes('const j = draw * 3')?'tether ok':'TETHER FAIL');

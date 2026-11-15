const fs=require("fs");
const j=JSON.parse(fs.readFileSync("tmp_research/eagle127_edges.json","utf8"));
console.log(Object.keys(j));
console.log(JSON.stringify(j.coords||j.coordinates).slice(0,300));
console.log("edges", j.edges.length, JSON.stringify(j.edges.slice(0,5)));
console.log(JSON.stringify(j.verification||{}).slice(0,300));

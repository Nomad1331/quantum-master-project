const fs=require("fs");
const j=JSON.parse(fs.readFileSync("tmp_research/eagle127_edges.json","utf8"));
const coords=j.coords, edges=j.edges;
const fmtPairs=(a)=>a.map(p=>`[${p[0]},${p[1]}]`).join(",");
let out="";
out+="// IBM Eagle r3 (ibm_brisbane) 127-qubit coupling map — real device data.\n";
out+="// Source: "+j.source+"\n";
out+="// sha256 of the two independent copies: "+j.verification.sha256_github_raw_copy+"\n";
out+="// 127 qubits, "+j.undirected_edge_count+" undirected bonds, degrees 1-3 (no degree-4 qubits).\n";
out+="// Coordinates are the device's own grid: x 1..15, y 1..13; bonds join Manhattan-distance-1 neighbours.\n";
out+="\n";
out+="export const EAGLE_QUBITS = 127;\n";
out+="export const EAGLE_BONDS = "+j.undirected_edge_count+";\n\n";
out+="export const EAGLE_COORDS: ReadonlyArray<readonly [number, number]> = [\n";
for(let i=0;i<coords.length;i+=8){ out+="  "+fmtPairs(coords.slice(i,i+8))+",\n"; }
out+="];\n\n";
out+="export const EAGLE_EDGES: ReadonlyArray<readonly [number, number]> = [\n";
for(let i=0;i<edges.length;i+=8){ out+="  "+fmtPairs(edges.slice(i,i+8))+",\n"; }
out+="];\n";
fs.writeFileSync("quantum-workbench/src/data/eagle127.ts",out);
console.log("wrote",out.length,"chars");

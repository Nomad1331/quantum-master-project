const fs=require("fs");
const b=fs.readFileSync("quantum-workbench/src/assets/fridge.glb");
const jsonLen=b.readUInt32LE(12);
const json=JSON.parse(b.slice(20,20+jsonLen).toString("utf8"));
console.log("meshes",json.meshes.length,"nodes",json.nodes.length,"materials",(json.materials||[]).length);
for(const m of json.meshes){ for(const p of m.primitives){ console.log("prim attrs:",Object.keys(p.attributes).join(","), "indices:", p.indices!==undefined, "mode:", p.mode); } }
const acc=json.accessors;
for(const m of json.meshes){ for(const p of m.primitives){ for(const [k,v] of Object.entries(p.attributes)){ const a=acc[v]; console.log(k, "count",a.count,"type",a.type,"norm",a.normalized||false); } } }
if(json.materials) console.log(JSON.stringify(json.materials).slice(0,400));

const fs=require("fs");
const b=fs.readFileSync("quantum-workbench/src/assets/fridge.glb");
const jl=b.readUInt32LE(12);
const json=JSON.parse(b.slice(20,20+jl).toString("utf8"));
const binStart=20+jl+8;
const acc=json.accessors, bvs=json.bufferViews;
const CT={5120:[1,"readInt8",127],5121:[1,"readUInt8",255],5122:[2,"readInt16LE",32767],5123:[2,"readUInt16LE",65535],5125:[4,"readUInt32LE",1],5126:[4,"readFloatLE",1]};
function readVec3(ai){
  const a=acc[ai], bv=bvs[a.bufferView];
  const [size,fn,norm]=CT[a.componentType];
  const comps=3;
  const stride=bv.byteStride||size*comps;
  const base=binStart+(bv.byteOffset||0)+(a.byteOffset||0);
  const out=[];
  for(let i=0;i<a.count;i++){
    const o=base+i*stride;
    const v=[];
    for(let c=0;c<comps;c++){
      let val=b[fn](o+c*size);
      if(a.normalized) val=val/norm;
      v.push(val);
    }
    out.push(v);
  }
  return out;
}
const prim=json.meshes[0].primitives[0];
console.log("attrs",JSON.stringify(prim.attributes), "ext", JSON.stringify(json.extensionsUsed||[]));
const pos=readVec3(prim.attributes.POSITION);
let minY=1e9,maxY=-1e9;
for(const v of pos){ if(v[1]<minY)minY=v[1]; if(v[1]>maxY)maxY=v[1]; }
const BIN=14, hi=new Array(BIN).fill(0), cnt=new Array(BIN).fill(0);
for(const v of pos){
  const t=(v[1]-minY)/(maxY-minY);
  const k=Math.min(BIN-1,Math.floor(t*BIN));
  const r=Math.hypot(v[0],v[2]);
  if(r>hi[k])hi[k]=r;
  cnt[k]++;
}
console.log("Y range", minY.toFixed(3), maxY.toFixed(3));
for(let k=0;k<BIN;k++) console.log(String(k).padStart(2), "yFrac", ((k+0.5)/BIN).toFixed(2), "maxR", hi[k].toFixed(3), "verts", cnt[k]);

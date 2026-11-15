const fs=require("fs");
const b=fs.readFileSync("quantum-workbench/src/assets/fridge.glb");
const jl=b.readUInt32LE(12);
const json=JSON.parse(b.slice(20,20+jl).toString("utf8"));
const binStart=20+jl+8;
const acc=json.accessors, bvs=json.bufferViews;
function readPos(ai){
  const a=acc[ai], bv=bvs[a.bufferView];
  const off=binStart+(bv.byteOffset||0)+(a.byteOffset||0);
  const stride=bv.byteStride||12;
  const out=[];
  for(let i=0;i<a.count;i++){
    const o=off+i*stride;
    out.push([b.readFloatLE(o),b.readFloatLE(o+4),b.readFloatLE(o+8)]);
  }
  return out;
}
const p=json.meshes[0].primitives[0];
const pos=readPos(p.attributes.POSITION);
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
console.log("Y range", minY.toFixed(2), maxY.toFixed(2));
console.log("bin  yFrac   maxRadius  verts");
for(let k=0;k<BIN;k++){
  const yf=((k+0.5)/BIN).toFixed(2);
  console.log(String(k).padStart(2), " ", yf, "  ", hi[k].toFixed(1).padStart(8), "  ", cnt[k]);
}

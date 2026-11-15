const fs=require('fs');
const p='tmp_research/models/fridge.obj';
const buf=fs.readFileSync(p,'utf8');
const lines=buf.split('\n');
let v=0,f=0,vt=0,vn=0,o=[],g=[];
let minx=1e9,miny=1e9,minz=1e9,maxx=-1e9,maxy=-1e9,maxz=-1e9;
for(const L of lines){
  if(L.startsWith('v ')){v++;const a=L.split(/\s+/);const x=+a[1],y=+a[2],z=+a[3];
    if(x<minx)minx=x; if(y<miny)miny=y; if(z<minz)minz=z;
    if(x>maxx)maxx=x; if(y>maxy)maxy=y; if(z>maxz)maxz=z;}
  else if(L.startsWith('f '))f++;
  else if(L.startsWith('vt '))vt++;
  else if(L.startsWith('vn '))vn++;
  else if(L.startsWith('o '))o.push(L.trim());
  else if(L.startsWith('g '))g.push(L.trim());
}
console.log(JSON.stringify({v,f,vt,vn,bbox:[minx,miny,minz,maxx,maxy,maxz],size:[maxx-minx,maxy-miny,maxz-minz],objects:o.slice(0,20),ocount:o.length,groups:g.slice(0,20),gcount:g.length},null,1));

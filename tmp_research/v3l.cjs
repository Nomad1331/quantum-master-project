const fs=require('fs');
let c=fs.readFileSync('src/stations/Cryostat.ts','utf8');
c=c.replace("this.inset.position.set(3.85, -2.55, 1.0);","this.inset.position.set(3.55, 1.05, 1.15);\n    this.inset.scale.setScalar(0.92);");
// drop the leader line: it only ever crossed the machine
c=c.replace(`    // leader from the canister down to the inset, so it reads as a magnified view
    const leadGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.55, -3.9, 0.3),
      new THREE.Vector3(2.95, -3.1, 0.7),
    ]);
    this.lead = new THREE.Line(
      leadGeo,
      new THREE.LineDashedMaterial({ color: 0x6f7a89, dashSize: 0.09, gapSize: 0.07, transparent: true, opacity: 0.7 }),
    );
    this.lead.computeLineDistances();
    this.lead.visible = false;
    this.group.add(this.lead);

`, '');
c=c.replace("  private lead: THREE.Line;\n","");
c=c.replace("    this.inset.visible = live;\n    this.lead.visible = live;","    this.inset.visible = live;");
fs.writeFileSync('src/stations/Cryostat.ts',c);
console.log('ok');

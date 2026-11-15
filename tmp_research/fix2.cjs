const fs=require('fs');
const p='src/stations/Eavesdropper.ts';
let s=fs.readFileSync(p,'utf8');
s=s.replace("this.labelAlice = mkBox(-3.6, 'ALICE');","this.labelAlice = mkBox(-2.6, 'ALICE');");
s=s.replace("this.labelBob = mkBox(3.6, 'BOB');","this.labelBob = mkBox(2.85, 'BOB');");
s=s.replace(/new THREE.Vector3\(-3\.05, 0\.9, 0\),\r?\n      new THREE.Vector3\(-1\.6, 0\.55, 0\),\r?\n      new THREE.Vector3\(0, 0\.42, 0\),\r?\n      new THREE.Vector3\(1\.6, 0\.55, 0\),\r?\n      new THREE.Vector3\(3\.05, 0\.9, 0\),/,
 "new THREE.Vector3(-2.15, 0.9, 0),\n      new THREE.Vector3(-1.15, 0.55, 0),\n      new THREE.Vector3(0, 0.42, 0),\n      new THREE.Vector3(1.2, 0.55, 0),\n      new THREE.Vector3(2.4, 0.9, 0),");
s=s.replace("pos: [0.3, 2.4, 9.4],","pos: [0.3, 2.5, 10.6],");
s=s.replace("    bias: 0.1,\n  };","    bias: 0.12,\n  };");
fs.writeFileSync(p,s);
console.log(s.includes('mkBox(-2.6')?'eve-x ok':'EVE X FAIL');
console.log(s.includes('-2.15, 0.9, 0')?'curve ok':'CURVE FAIL');

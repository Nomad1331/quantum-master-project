const fs=require('fs');
let a=fs.readFileSync('src/stations/AnswerSpace.ts','utf8');
a=a.replace("pos: [0.15, 1.9, 11.2],","pos: [0.15, 2.1, 9.7],");
a=a.replace("look: [0, 0.25, 0],","look: [0, 0.52, 0],");
fs.writeFileSync('src/stations/AnswerSpace.ts',a);
let r=fs.readFileSync('..\\QUANTUM_ARTIFACT_ROADMAP.md','utf8');
r += `

---

## 7. Build log — what actually changed

Written after the build, so this file is not a hopeful plan.

**The cryostat is not procedural any more.** The first pass modelled it from cylinders and tubes and it read exactly like what it was: plates tied together with string. It was replaced with a real model — "3D Printable Dilution Fridge" by Onri Jay Benally (CC BY 4.0) — decimated from 577k to ~58k triangles with glTF-Transform and re-materialled. That is 578 kB, inlined, and it is the single biggest visual upgrade in the build. Attribution is on the title screen and the close beat, as the licence requires.

**Normals had to be computed at load.** The source OBJ ships no normals, so every face shaded off one constant normal and the gold read as matte plastic. Faceted normals are computed once on load, which is also the correct look for machined parts.

**Every station got a different visual kind,** because eight 3D scenes in one language would have been eight flavours of the same thing: a voxel volume, a wire globe, a photographed-scale machine, a chip on a die, a dot plane, a bus schematic, a circuit diagram in space, an optical link, a line chart.

**Composition is the thing that took the iterations, not the code.** The first pass at every station was framed too close and ran under the left headline column. The fix that generalises: every station declares a \`bias\` — how far the view is nudged left — so the subject lands right of the type block instead of behind it.

**Three real bugs worth recording.** Materials are shared across stations, so recolouring one trace recoloured every copper part in the app until each trace got its own clone. The trojan's "plant" action called reset and deleted the trojan it had just planted. And a uniform Catmull-Rom spline overshot between control points and turned the cable loom into a starburst; centripetal interpolation fixed it.

**Claims were corrected, not just decorated.** The 59.3% is labelled a noise model, because the paper says \`Under physical decoherence modeling\` and \`ibm_brisbane\` was retired on 3 November 2025. The copy states N classical queries and 1 phase-oracle query, never 2^N. A fabricated "112 added gates" figure was found in the trojan readout during review and removed.

**The deliverable is one file.** \`vite-plugin-singlefile\` inlines fonts, model and code into a 2.2 MB \`dist/index.html\` that was verified rendering from \`file://\` with no server.
`;
fs.writeFileSync('..\\QUANTUM_ARTIFACT_ROADMAP.md',r);
console.log('ok');

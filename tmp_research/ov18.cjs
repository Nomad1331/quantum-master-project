const fs=require('fs');
let h=fs.readFileSync('src/shell/Chrome.tsx','utf8');
h=h.replace('benchmark: nine instruments, ten presenters, one','benchmark: eight instruments, ten presenters, one');
h=h.replace('benchmark: nine\n        instruments','benchmark: eight\n        instruments');
fs.writeFileSync('src/shell/Chrome.tsx',h);
console.log(h.includes('eight')?'ok':'FAIL');

let r=fs.readFileSync('..\\QUANTUM_ARTIFACT_ROADMAP.md','utf8');
r += `

---

## 8. Overhaul pass — what changed after the first build

Written after the second round of work, in response to a review on a live screen.

**The cryostat was upside down, and it was the model's fault, not mine.** Measured from the GLB vertex buffer: the widest plate sits at −Y (max radius 0.571 of the bounding box) and the narrow mixing-chamber canister at +Y (0.289). The source mesh is stored head-down. It is now rotated 180° about X before anything is measured, so the 300 K flange hangs at the top and the 15 mK can points down. That single line changed the object from "Christmas tree base" to a dilution refrigerator.

**The camera is no longer locked.** Drag orbits, the wheel zooms, and both ease back to the directed framing on \`R\` or on a beat change. Stations that use the pointer for something else (the Bloch vector, the answer-space hover) consume the press instead, so the two never fight. Clicks and drags are separated by a 6 px threshold.

**Beat 01 was rebuilt twice.** The first pass was a dense 16×16×16 grid of adjacent cubes, which reads as a solid slab at any projector distance — the reviewer was right that it looked like Minecraft dirt. Three parts air to one part cell, plus a laser plane sweeping each pass and dust where cells die, turned it into a lattice of 4,096 addressable cells. **Hover any cell and the readout prints its binary coordinate**; that is what makes the volume an address space rather than a decorative cube.

**Beat 09 was deleted.** It restated the scorecard that the deck already shows. The demo now ends on QKD Defense Track's tamper alarm, which is the stronger close.

**Two bugs worth keeping in the record.** The trojan's "found" line could disagree with the planted line because \`clearScan\` reset the plant it had just made. And the QBER counter sampled frame boundaries, so at some frame rates it counted zero photons forever; it now derives the count from elapsed intercept time at a fixed photon rate, which is identical at any frame rate.

**Still true, still labelled:** 59.3% is a noise model, N classical queries not 2^N, and \`ibm_brisbane\` was retired on 3 November 2025.
`;
fs.writeFileSync('..\\QUANTUM_ARTIFACT_ROADMAP.md',r);
console.log('roadmap updated');

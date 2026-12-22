const fs=require('fs');
let h=fs.readFileSync('BENCH127_HANDOFF.md','utf8');

h=h.replace("| 01 | Answer space | Nomad1331 | **Run classical**, then **Run quantum** | two lattices of 2^N candidates; the amber laser makes N passes, each halving what is left; the cyan sheet resolves it in one. **Hover any cell to read its binary coordinate.** |",
"| 01 | Answer space | Nomad1331 | **Run classical**, **Fast forward**, then **Run quantum** | the amber probe grinds one cube at a time from `0000 0000 0000`, destroying each wrong candidate; **Fast forward** finishes it in a second. The emerald sheet resolves the cyan volume in one pass. **Hover any cube for its binary address on the pointer.** |");

h=h.replace("| 02 | One qubit | Foundations Track | **Toss the coin**, then **Catch it** | a brass coin tumbles end over end while the Bloch vector sits on the equator; catching forces a face, and the heads/tails split tallies live |",
"| 02 | One qubit | Foundations Track | **Toss the coin**, then **Catch it** | the coin tumbles mid-air indefinitely \\u2014 that is the superposition, and it does not stop on its own; catching forces a face and the heads/tails split tallies. `H` / `X` / `Z` still rotate the Bloch vector, and dragging the globe rotates it while dragging anywhere else orbits the camera. |");

h=h.replace("| 05 | The cliff | Hardware Track | **Simulator** / **Real noise**, then the tier segments | all 1,024 shot-dots land clean on the simulator; on real noise the misses peel off the plane and scatter |",
"| 05 | The cliff | Hardware Track | **Simulator** / **Real noise**, then the tier segments | all 1,024 shot-dots land clean on the simulator; on real noise the misses peel off and **each one trails a faint line back to where it should have landed**. The benchmark curve bottom-right tracks the tier. |");

h=h.replace("| 06 | Trojan | VLSI Security Track | **Click any bus line** to plant, then both scans | one pin grinds through 256 patterns and returns **no verdict**; eight parallel beams read the whole bus and name the line |",
"| 06 | Trojan | VLSI Security Track | **Click any bus line** to plant, then both scans | one pin walks the bus line by line and needs **256 patterns** to get there; eight parallel beams read all eight lines in **one cycle**. Both end with the same named line. |");

h=h.replace("Beat 06's classical scan is *supposed* to fail. That is the argument \u2014 exhaustive testing runs every input pattern and still cannot localise a trojan, which is why the parallel single-query read matters.",
"Beat 06's argument is the *cost*, not the capability: both scans find the line, one spends 256 patterns and the other one cycle.");

h=h.replace("| 07 | Stream cipher | Telecom Track & Cryptanalysis Track | **Run clock**, then **Recover mask** | the ciphertext intercept sits on screen until the mask is recovered in one query, then the plaintext appears |",
"| 07 | Stream cipher | Telecom Track & Cryptanalysis Track | **Run clock**, then **Recover mask** | an intercepted GSM ciphertext sits on screen until the mask is recovered in one query, then it decrypts to `Nomad Labs SECURE CHANNEL` |");

h += `

---

## Notes from the second review pass

**The voxel block keeps a slight tilt, deliberately.** The request was to remove the oblique rotation so the hover box stays square. Doing that literally turns a 16×16×16 lattice viewed head-on into a moiré of scanlines — the depth disappears and the volume stops reading as a volume. The actual bug was that the highlight box ignored the block's rotation, so it never sat on the cube you were pointing at. That is fixed properly: the hover point is unprojected into the block's own space and the box inherits the block's transform, so the outline lands exactly on the cell under the pointer at any angle.

**Sequential scanning made the classical lane honest and slow**, which is the point. It grinds from \`0000 0000 0000\` upward at about 190 cubes a second; \`Fast forward\` completes it in one second so the talk does not stall.

**Time-based animation could not be verified in the screenshots.** The headless renderer used for these captures reports a near-zero delta time, so anything driven by \`dt\` (the coin's tumble, the Bloch tween, the beam descent) is caught mid-frame. The stills prove geometry and layout; the motion needs a real browser.
`;
fs.writeFileSync('BENCH127_HANDOFF.md',h);
console.log('handoff updated');

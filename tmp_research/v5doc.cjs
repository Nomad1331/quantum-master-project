const fs=require('fs');
let h=fs.readFileSync('BENCH127_HANDOFF.md','utf8');
h=h.replace("| 03 | 15 millikelvin | Cryogenics Track | **Pump down**, then any of **H \u03c0/2** \u00b7 **X \u03c0** \u00b7 **Z phase** \u00b7 **Readout** | **fire it warm first**: the packet dies half way in a red burst, banner `SIGNAL DROWNED BY THERMAL NOISE`. At 15 mK it lands and drives the transmon: the HUD card in the left column shows `Mixing chamber core \u00b7 15 mK` and the state moves \u2014 `H` \u2192 `|+\u27e9`, `X` \u2192 `|1\u27e9`, `Z` \u2192 `|\u2212\u27e9`, readout collapses it to a basis state. |",
"| 03 | 15 millikelvin | Cryogenics Track | **Pump down**, then any of **H \u03c0/2** \u00b7 **X \u03c0** \u00b7 **Z phase** \u00b7 **Readout** | **fire it warm first**: the packet dies half way in a red burst, banner `SIGNAL DROWNED BY THERMAL NOISE`. At 15 mK it lands and drives the transmon on the die under the mixing chamber: `|0\u27e9` runs a **clockwise cyan** current, `|1\u27e9` an **anticlockwise magenta** one, `|+\u27e9` and `|\u2212\u27e9` run **both at once** (amber on `|\u2212\u27e9`), and readout collapses it to one direction. Two camera buttons under the title \u2014 **Chandelier** / **Chip** \u2014 switch between the whole machine and the die. |");
h=h.replace("| 02 | One qubit | Foundations Track | the gates, or **Toss** / **Catch** |",
"| 02 | One qubit | Foundations Track | the gates, or **Toss** / **Catch** | the coin sits to the **left** of the globe. ");
fs.writeFileSync('BENCH127_HANDOFF.md',h);
console.log('ok');

/**
 * The talk, as data. This is the file to edit if a name changes or a beat is
 * reordered — nothing else in the app hard-codes who says what.
 */

export interface Beat {
  /** station id */
  id: string;
  code: string;
  name: string;
  eyebrow: string;
  title: string;
  lead: string;
  presenter: string;
  /** the line to say while the control is on screen */
  cue: string;
  accent: 'quantum' | 'thermal' | 'alert';
}

export const BEATS: Beat[] = [
  {
    id: 'answer-space',
    code: '01',
    name: 'Answer space',
    eyebrow: 'Beat 01 · The query advantage',
    title: 'Twelve questions, or one',
    lead:
      'A 12-bit secret has 4,096 possible answers. A classical parser pins down one bit per query, so it needs twelve. Bernstein–Vazirani hands the whole string back in one phase-oracle pass.',
    presenter: 'Nomad1331',
    cue: 'Classical needs N queries for N bits. Quantum needs one. Watch the answer space collapse.',
    accent: 'quantum',
  },
  {
    id: 'one-qubit',
    code: '02',
    name: 'One qubit',
    eyebrow: 'Beat 02 · A controlled wave',
    title: 'A bit is a switch. A qubit is a wave.',
    lead:
      'Hold a coin still and it is heads or tails. Spin it and it is neither until it lands. The Bloch sphere is that spin: every gate is a rotation on it, and measurement is where it stops.',
    presenter: 'Foundations Track',
    cue: 'Drag the arrow yourself, then press H and watch it leave the pole.',
    accent: 'quantum',
  },
  {
    id: 'cryostat',
    code: '03',
    name: '15 millikelvin',
    eyebrow: 'Beat 03 · The physical machine',
    title: 'The gold chandelier',
    lead:
      'A transmon only behaves as a qubit when the heat around it sits below a single microwave photon. That is what this stack of plates buys: 300 kelvin at the top flange, 15 millikelvin at the chip.',
    presenter: 'Cryogenics Track',
    cue: 'Drag the cooling ladder down and watch the machine go quiet.',
    accent: 'thermal',
  },
  {
    id: 'heavy-hex',
    code: '04',
    name: 'Heavy-hex',
    eyebrow: 'Beat 04 · The lattice',
    title: 'A honeycomb, not a network',
    lead:
      'Eagle’s 127 transmons are not wired to each other. Each talks to two or three neighbours, so a gate between distant qubits has to be walked across the lattice in SWAPs. Our 12-bit circuit pays 68 layers of depth for 11 logical ones.',
    presenter: 'Benchmark Track',
    cue: 'Pick two qubits far apart and watch the route. That detour is the tax.',
    accent: 'thermal',
  },
  {
    id: 'cliff',
    code: '05',
    name: 'The cliff',
    eyebrow: 'Beat 05 · Measured',
    title: 'Exact in the maths, fragile in the metal',
    lead:
      'Same circuit, same 1,024 shots. The simulator returns the right string every time. Run it through our Eagle noise model and the right string loses votes as the register grows — not because the algorithm is wrong, but because the hardware runs out of coherence first.',
    presenter: 'Hardware Track',
    cue: 'Drag across the tiers and count the misses: 98.2% at four bits, 59.3% at twelve.',
    accent: 'alert',
  },
  {
    id: 'trojan',
    code: '06',
    name: 'Trojan',
    eyebrow: 'Beat 06 · Silicon',
    title: 'A backdoor etched at the fab',
    lead:
      'A hardware trojan is a few hundred gates added during fabrication, indistinguishable from the design in a photograph. Exhaustive testing is 2^N patterns. A linear check is one query — the same primitive, pointed at a chip.',
    presenter: 'VLSI Security Track',
    cue: 'Plant the trojan, then run both scans and watch the counters diverge.',
    accent: 'alert',
  },
  {
    id: 'stream-cipher',
    code: '07',
    name: 'Stream cipher',
    eyebrow: 'Beat 07 · Ciphers',
    title: 'The keystream has a rule',
    lead:
      'An LFSR makes a keystream that looks random and is not. Its taps are a linear function of the state, so one query over the recurrence recovers the whole mask. A5/1 adds nonlinearity on top — the linear layer still falls first.',
    presenter: 'Telecom Track & Cryptanalysis Track',
    cue: 'Clock it, then solve. The recovered mask reproduces the identical keystream.',
    accent: 'alert',
  },
  {
    id: 'eavesdropper',
    code: '08',
    name: 'Eavesdropper',
    eyebrow: 'Beat 08 · The defence',
    title: 'You cannot listen without marks',
    lead:
      'Alice sends single photons in one of two bases. Eve must guess the basis and resend, and when she guesses wrong the bit flips. Run it and her error rate settles at one quarter — high enough that Alice and Bob throw the key away.',
    presenter: 'QKD Defense Track',
    cue: 'Turn Eve on and watch the error rate climb toward 25%.',
    accent: 'alert',
  },

];

export const ROSTER = [
  { team: 'Hardware & benchmark', names: 'Nomad1331 · Foundations Track · Cryogenics Track · Benchmark Track · Hardware Track' },
  { team: 'Security & cryptanalysis', names: 'Security Co-Lead · VLSI Security Track · Telecom Track · Cryptanalysis Track · QKD Defense Track' },
];

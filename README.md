![Quantum Master Project](docs/thumbnail.png)

# Quantum Master Project

127-qubit IBM Eagle (`heavy-hex`) benchmarking suite, Bernstein–Vazirani scaling experiments, and an interactive Three.js cryogenic workbench (`quantum-workbench/`).

## Overview

This repository brings together:

- **Qiskit Benchmarking & Quantum Algorithms**
  - `scalable_bernstein_vazirani.py` — 4-bit, 8-bit, and 12-bit Bernstein–Vazirani oracle scaling vs. classical $O(n)$ queries.
  - `transpilation_benchmark_127qubit.py` — 127-qubit `FakeBrisbane` / Eagle R3 heavy-hex routing, SWAP overhead, and native ECR pulse-depth benchmarks.
  - `run_quantum_benchmarks.py` — unified benchmark runner across simulator and transpiled topologies.
  - `bell_state_entanglement.py` & `my_first_quantum.py` — foundational Bell-state entanglement and single-qubit measurement scripts.
- **Interactive 3D Cryogenic Workbench (`quantum-workbench/`)**
  - React + TypeScript + Vite + Three.js interactive lab (`Bench 127`) covering the dilution refrigerator thermal ladder (`300 K` to `15 mK`), microwave $\pi/2$ / $X_\pi$ / $Z$ pulse control, 127-qubit heavy-hex lattice routing, hardware Trojan detection, LFSR stream-cipher cryptanalysis, and QKD eavesdropper alarm.
  - `STANDALONE_BENCH_127.html` — self-contained single-file build of the 3D workbench.
- **Presentation Decks & Visuals**
  - `.pptx` presentation decks, deck builders (`build_interactive_quantum_deck.py`, `build_quantum_animated.py`, `build_v3_deck.py`), slide previews (`animated_previews/`, `content_slide_screenshots/`, `deck_visuals/`, `shots/`), and `gesture_clicker.py` for hands-free slide navigation.

## Repository Structure

```text
.
├── quantum-workbench/              # Interactive Three.js + React + Vite 3D lab
├── docs/                           # Repository hero assets
├── deck_visuals/                   # Module cards and technical diagrams
├── animated_previews/              # Rendered deck frame previews
├── content_slide_screenshots/      # Slide visual captures
├── shots/                          # 3D workbench verification captures
├── scalable_bernstein_vazirani.py  # BV 4/8/12-bit oracle scaling
├── transpilation_benchmark_127qubit.py # 127Q heavy-hex transpilation benchmark
├── run_quantum_benchmarks.py       # Benchmark suite runner
├── bell_state_entanglement.py      # Bell state entanglement demo
├── my_first_quantum.py             # Single-qubit superposition & measurement
├── gesture_clicker.py              # MediaPipe hand-gesture slide controller
└── STANDALONE_BENCH_127.html       # Standalone single-file 3D workbench
```

## Quickstart

### Python / Qiskit Benchmarks

```bash
pip install qiskit qiskit-aer qiskit-ibm-runtime matplotlib
python run_quantum_benchmarks.py
python transpilation_benchmark_127qubit.py
```

### Interactive 3D Workbench

```bash
cd quantum-workbench
npm install
npm run dev
```

Or open `STANDALONE_BENCH_127.html` directly in a browser.

## Author

Built by **Nomad1331** ([Nomad Labs](https://github.com/Nomad1331)).

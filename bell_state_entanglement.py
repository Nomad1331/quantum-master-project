"""
Brick 10: 2-Qubit Bell State Entanglement Circuit
Department of EXTC, Nomad Labs — Applied Physics Quantum Lab
Author: Nomad1331
"""

import sys

# Ensure Windows terminal outputs Unicode box-drawing characters cleanly
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator

print("=" * 60)
print("     BRICK 10: CODING THE BELL STATE ENTANGLEMENT")
print("=" * 60)

# Step 1: Create a quantum circuit with 2 qubits and 2 classical bits
# q0 = Boss (Control), q1 = Follower (Target)
# c0, c1 = classical readout registers
qc = QuantumCircuit(2, 2)

# Step 2: Flick the Boss qubit into a 50/50 spin
# State becomes: (|00⟩ + |10⟩) / √2
qc.h(0)

# Step 3: Entangle them using a CNOT gate (Control=q0, Target=q1)
# State transforms into: (|00⟩ + |11⟩) / √2
qc.cx(0, 1)

# Step 4: Slap both coins flat onto the table (Measure both qubits)
# Measure q0 -> c0, and q1 -> c1
qc.measure([0, 1], [0, 1])

# Step 5: Draw the circuit in clean ASCII
print("\n[1] THE BELL STATE QUANTUM CIRCUIT:")
print(qc.draw(output="text"))

# Step 6: Simulate the circuit on AerSimulator for 1,024 shots
sim = AerSimulator()
job = sim.run(qc, shots=1024)
counts = job.result().get_counts()

print("\n" + "=" * 60)
print("   [2] MEASUREMENT HISTOGRAM COUNTS (1,024 SHOTS)")
print("=" * 60)
print(f"Raw Counts: {counts}")

count_00 = counts.get('00', 0)
count_11 = counts.get('11', 0)
count_01 = counts.get('01', 0)
count_10 = counts.get('10', 0)

print(f"\n  * Outcome '00': {count_00:>4} shots ({count_00/10.24:.1f}%)")
print(f"  * Outcome '11': {count_11:>4} shots ({count_11/10.24:.1f}%)")
print(f"  * Outcome '01': {count_01:>4} shots ({count_01/10.24:.1f}%)")
print(f"  * Outcome '10': {count_10:>4} shots ({count_10/10.24:.1f}%)")

print("\n" + "=" * 60)
print("   [3] PHYSICAL INTERPRETATION & PROOF OF ENTANGLEMENT")
print("=" * 60)
if count_01 == 0 and count_10 == 0:
    print("SUCCESS: 100% PERFECT CORRELATION PROVEN!")
    print("- '01' and '10' appeared EXACTLY ZERO TIMES.")
    print("- Whenever Qubit 0 collapsed to 0, Qubit 1 was GUARANTEED to be 0.")
    print("- Whenever Qubit 0 collapsed to 1, Qubit 1 was GUARANTEED to be 1.")
    print("- The two qubits are mathematically inseparable: |Φ⁺⟩ = (|00⟩ + |11⟩)/√2.")
else:
    print("Noise detected!")
print("=" * 60)

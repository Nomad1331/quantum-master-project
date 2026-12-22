"""
Brick 9: First 1-Qubit Quantum Circuit
Department of EXTC, Nomad Labs — Applied Physics Quantum Lab
Author: Nomad1331
"""

import sys
# Ensure Windows terminal outputs Unicode box-drawing characters cleanly
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator

# Step 1: Create a circuit with 1 Qubit (q0) and 1 Classical Bit (c0)
qc = QuantumCircuit(1, 1)

# Step 2: Flick the coin into a 50/50 spin (Hadamard gate)
qc.h(0)

# Step 3: Slap the coin flat (Measure Qubit 0 into Classical Bit 0)
qc.measure(0, 0)

# Step 4: Run the circuit 1,000 times on the local AerSimulator
sim = AerSimulator()
job = sim.run(qc, shots=1000)
counts = job.result().get_counts()

# Step 5: Display the ASCII circuit and the measurement histogram counts
print("=" * 45)
print("       YOUR FIRST QUANTUM CIRCUIT")
print("=" * 45)
print(qc.draw(output="text"))

print("\n" + "=" * 45)
print("    MEASUREMENT HISTOGRAM (1000 SHOTS)")
print("=" * 45)
print(counts)

"""
Brick 11: Scalable Bernstein-Vazirani Quantum Circuit Builder
Department of EXTC, Nomad Labs — Applied Physics Quantum Lab
Author: Nomad1331
"""

import sys

# Ensure Windows terminal outputs Unicode cleanly
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator

def build_bv_circuit(secret_string: str) -> QuantumCircuit:
    """
    Dynamically builds a Bernstein-Vazirani quantum circuit for ANY arbitrary secret string.
    
    Parameters:
        secret_string (str): Binary key to hide inside the oracle (e.g., '1011' or '110100110101')
        
    Returns:
        QuantumCircuit: Complete 5-step quantum circuit with N+1 qubits and N classical bits.
    """
    n = len(secret_string)
    
    # N data qubits + 1 helper ancilla qubit (at index n)
    # N classical bits to record the final secret key
    qc = QuantumCircuit(n + 1, n)
    
    # -------------------------------------------------------------
    # Step 1: Prepare the Ancilla Qubit in the minus state |->
    # -------------------------------------------------------------
    qc.x(n)
    qc.h(n)
    qc.barrier()  # Visual divider for clean circuit reading
    
    # -------------------------------------------------------------
    # Step 2: Flick all N data qubits into superposition
    # -------------------------------------------------------------
    for i in range(n):
        qc.h(i)
    qc.barrier()
    
    # -------------------------------------------------------------
    # Step 3: The Secret Oracle (Phase Kickback via CNOTs)
    # Note: Qiskit prints strings in Little-Endian format (q0 on right),
    # so we reverse the string to match qubit index i to bit position!
    # -------------------------------------------------------------
    for i, bit in enumerate(reversed(secret_string)):
        if bit == '1':
            qc.cx(i, n)  # Control = data qubit i, Target = Ancilla n
    qc.barrier()
    
    # -------------------------------------------------------------
    # Step 4: Decode with Hadamards (Wave Interference Engine)
    # -------------------------------------------------------------
    for i in range(n):
        qc.h(i)
    qc.barrier()
    
    # -------------------------------------------------------------
    # Step 5: Slap the coins flat (Measure data qubits into classical bits)
    # -------------------------------------------------------------
    qc.measure(range(n), range(n))
    
    return qc

def run_bv_benchmark(secret_string: str):
    print("=" * 65)
    print(f"  BENCHMARKING SECRET KEY: '{secret_string}' (Length: {len(secret_string)} bits)")
    print("=" * 65)
    
    # Build circuit
    qc = build_bv_circuit(secret_string)
    
    # Print circuit diagram if small enough (<= 6 bits)
    if len(secret_string) <= 6:
        print("\n[CIRCUIT DIAGRAM]:")
        print(qc.draw(output="text"))
    else:
        print(f"\n[CIRCUIT STATS]: {len(secret_string)+1} Qubits, {len(secret_string)} Classical Bits, Depth: {qc.depth()}")
        
    # Run on local AerSimulator for 1,024 shots
    sim = AerSimulator()
    job = sim.run(qc, shots=1024)
    counts = job.result().get_counts()
    
    print("\n[EXECUTION RESULTS]:")
    print(f"Histogram Output: {counts}")
    
    recovered_key = max(counts, key=counts.get)
    fidelity = (counts.get(secret_string, 0) / 1024) * 100
    
    print(f"Expected Secret : {secret_string}")
    print(f"Recovered Secret: {recovered_key}")
    print(f"Oracle Queries  : EXACTLY 1 QUERY (O(1))")
    print(f"Success Fidelity: {fidelity:.1f}%")
    
    if recovered_key == secret_string and fidelity == 100.0:
        print(">>> STATUS: PERFECT 100% QUANTUM EXTRACTION VERIFIED! <<<")
    else:
        print(">>> STATUS: ERROR DETECTED <<<")
    print("=" * 65 + "\n")

if __name__ == "__main__":
    # Test 1: The standard 4-bit key from our presentation (Slide 20-21)
    run_bv_benchmark("1011")
    
    # Test 2: The massive 12-bit key (The Research Milestone from Slide 26)
    run_bv_benchmark("110100110101")

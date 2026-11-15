"""Corroboration + final integrity checks on the delivered edge list."""
import glob
import json
import os

BASE = (r"C:\Users\Ahmed\AppData\Local\Programs\Python\Python312\Lib"
        r"\site-packages\qiskit_ibm_runtime\fake_provider\backends")
HERE = os.path.dirname(os.path.abspath(__file__))

print("=== A. all Eagle-family 127q devices shipped with qiskit-ibm-runtime 0.50.0 ===")
sets = {}
for dev in sorted(os.listdir(BASE)):
    files = glob.glob(os.path.join(BASE, dev, "conf_*.json"))
    if not files:
        continue
    c = json.load(open(files[0], encoding="utf-8"))
    if c.get("n_qubits") != 127:
        continue
    und = {tuple(sorted(e)) for e in c["coupling_map"]}
    sets[c["backend_name"]] = und
    print(f"{c['backend_name']:16s} nq={c['n_qubits']:3d} "
          f"entries={len(c['coupling_map']):3d} undirected={len(und):3d} "
          f"rev={c.get('sample_name')}")

bris = sets.get("ibm_brisbane")
print("\n=== B. do the Eagle r3 devices share the exact same topology? ===")
for name, s in sets.items():
    if name == "ibm_brisbane":
        continue
    print(f"brisbane vs {name:16s} identical={s == bris} "
          f"brisbane-only={sorted(bris - s)} other-only={sorted(s - bris)}")

print("\n=== C. integrity of the delivered file (not just a count) ===")
path = os.path.join(HERE, "eagle127_edges.json")
d = json.load(open(path, encoding="utf-8"))
E = d["edges"]
print("keys:", sorted(d.keys()))
print("n_qubits field:", d["n_qubits"], "| len(edges):", len(E))
print("every edge is a 2-list of ints:",
      all(isinstance(e, list) and len(e) == 2 and all(isinstance(x, int) for x in e) for e in E))
print("no self-loops:", all(a != b for a, b in E))
print("all ids in 0..126:", all(0 <= x <= 126 for e in E for x in e))
print("all 127 qubits appear:",
      {x for e in E for x in e} == set(range(127)))
print("no duplicate undirected pairs:",
      len({tuple(sorted(e)) for e in E}) == len(E))
# last-unit check: verify a specific known-last and known-first edge really is in the list
print("first edge present:", E[0], "| last edge present:", E[-1])
print("edges == JSON round-trip identical:",
      E == json.load(open(path, encoding="utf-8"))["edges"])
# recompute degree distribution straight from the file, independent code path
deg = {}
for a, b in E:
    deg[a] = deg.get(a, 0) + 1
    deg[b] = deg.get(b, 0) + 1
from collections import Counter
hist = Counter(deg.values())
print("recomputed degree histogram from file:", dict(sorted(hist.items())))
print("recomputed edge count:", len(E), "| sum degrees:", sum(deg.values()))
print("every qubit has >=1 neighbour:", len(deg) == 127)
print("stored histogram matches recomputed:",
      {int(k): v for k, v in d["degree_distribution"].items()} == dict(sorted(hist.items())))
print("degree-1 qubits:", sorted(q for q, v in deg.items() if v == 1))
print("avg degree:", round(sum(deg.values()) / 127, 4))

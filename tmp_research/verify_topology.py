"""Deeper verification of the Eagle r3 127-qubit topology.

Checks:
  A. Qiskit's own FakeBrisbane / FakeWashington objects (not just the JSON)
  B. coupling map symmetry convention in Qiskit
  C. geometric rule from `coords` (Manhattan distance 1?)
  D. bipartiteness / 2-colouring -> the heavy-hex "vertex + edge" structure
  E. whether the two degree-1 qubits are lattice endpoints
"""
import json
import os
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(HERE, "eagle127_edges.json"), encoding="utf-8"))
edges = [tuple(e) for e in d["edges"]]
nq = d["n_qubits"]
coords = d["coords"]

print("=" * 70)
print("A. Qiskit objects: FakeBrisbane vs FakeWashington")
print("=" * 70)
from qiskit_ibm_runtime.fake_provider import FakeBrisbane, FakeWashingtonV2

for cls in (FakeBrisbane, FakeWashingtonV2):
    b = cls()
    cm = b.coupling_map
    pairs = [tuple(sorted(e)) for e in cm.get_edges()]
    print(f"{cls.__name__}: name={b.name} num_qubits={b.num_qubits} "
          f"get_edges()={len(cm.get_edges())} unique_undirected={len(set(pairs))}")
    sym = cm.is_symmetric() if callable(cm.is_symmetric) else cm.is_symmetric
    size = cm.size() if callable(cm.size) else cm.size
    print(f"   coupling_map.is_symmetric={sym}  coupling_map.size={size}")
    global _first
    if cls is FakeBrisbane:
        qk = set(pairs)
print("\nFakeBrisbane.get_edges() set == JSON edge set:", qk == {tuple(sorted(e)) for e in edges})

print()
print("=" * 70)
print("B. direction convention")
print("=" * 70)
rev = {(b, a) for a, b in edges}
eset = set(edges)
print("edges:", len(edges), "| pairs appearing in both directions:", len(eset & rev))
print("-> JSON coupling_map stores ONE direction per physical bond (",
      len(set(map(lambda e: tuple(sorted(e)), edges))), "unique bonds)")

print()
print("=" * 70)
print("C. geometry: is the graph the Manhattan-distance-1 graph on coords?")
print("=" * 70)
for label, rule in [
    ("|dx|+|dy| == 1", lambda dx, dy: abs(dx) + abs(dy) == 1),
    ("|dx|=2,dy=0 or |dx|=|dy|=1", lambda dx, dy: (abs(dx), abs(dy)) in {(2, 0), (1, 1)}),
]:
    geo = {(i, j) for i in range(nq) for j in range(i + 1, nq)
           if rule(coords[i][0] - coords[j][0], coords[i][1] - coords[j][1])}
    und = {tuple(sorted(e)) for e in edges}
    print(f"rule {label:30s} -> {len(geo):3d} edges; matches coupling: {geo == und}")
print("coords x range:", min(c[0] for c in coords), "-", max(c[0] for c in coords),
      "| y range:", min(c[1] for c in coords), "-", max(c[1] for c in coords))
print("coords latin-square check (unique):", len({tuple(c) for c in coords}) == nq)

print()
print("=" * 70)
print("D. bipartite 2-colouring (the heavy-hex vertex/edge-builder structure)")
print("=" * 70)
und = sorted({tuple(sorted(e)) for e in edges})
adj = defaultdict(set)
for a, b in und:
    adj[a].add(b)
    adj[b].add(a)
color = {}
ok = True
for start in range(nq):
    if start in color:
        continue
    color[start] = 0
    stack = [start]
    while stack:
        v = stack.pop()
        for w in adj[v]:
            if w not in color:
                color[w] = 1 - color[v]
                stack.append(w)
            elif color[w] == color[v]:
                ok = False
print("graph is bipartite:", ok)

deg = {q: len(adj[q]) for q in range(nq)}
for c in (0, 1):
    cls = [q for q in range(nq) if color[q] == c]
    dc = Counter(deg[q] for q in cls)
    print(f"colour {c}: {len(cls):3d} qubits, degree counts {dict(sorted(dc.items()))}")

by_y = defaultdict(lambda: defaultdict(int))
for q in range(nq):
    by_y[coords[q][1]][color[q]] += 1
print("\ncolour per row (y): ", {y: dict(v) for y, v in sorted(by_y.items())})

print()
print("=" * 70)
print("E. degree-1 endpoints and degree-3 qubits")
print("=" * 70)
print("degree-1 qubits:", [(q, coords[q]) for q in range(nq) if deg[q] == 1])
print("degree-3 qubits:", sorted(q for q in range(nq) if deg[q] == 3))
print("degree-3 count:", sum(1 for q in range(nq) if deg[q] == 3))
print("degree histogram:", dict(sorted(Counter(deg.values()).items())))
print("sum(deg) =", sum(deg.values()), "= 2 x", len(und))

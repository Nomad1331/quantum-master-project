"""Extract the Eagle r3 (ibm_brisbane) coupling map from real primary data.

Sources compared:
  1. Local installed qiskit-ibm-runtime conf_brisbane.json (shipped by Qiskit)
  2. Raw GitHub copy of the same file (downloaded to tmp_research/)
Compares the two edge sets and writes tmp_research/eagle127_edges.json.
"""
import json
import os
import hashlib

HERE = os.path.dirname(os.path.abspath(__file__))

LOCAL = r"C:\Users\Ahmed\AppData\Local\Programs\Python\Python312\Lib\site-packages\qiskit_ibm_runtime\fake_provider\backends\brisbane\conf_brisbane.json"
GITHUB = os.path.join(HERE, "conf_brisbane_github.json")

SRC_GITHUB = "https://raw.githubusercontent.com/Qiskit/qiskit-ibm-runtime/main/qiskit_ibm_runtime/fake_provider/backends/brisbane/conf_brisbane.json"


def load(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def edges_of(conf):
    return [list(e) for e in conf["coupling_map"]]


def degrees(edges, n):
    d = {i: 0 for i in range(n)}
    for a, b in edges:
        d[a] += 1
        d[b] += 1
    return d


def normalize(edges):
    """Undirected edge set, sorted, to test whether maps are the same graph."""
    return {(min(a, b), max(a, b)) for a, b in edges}


local = load(LOCAL)
gh = load(GITHUB)

print("=== provenance ===")
for name, path in (("local", LOCAL), ("github", GITHUB)):
    raw = open(path, "rb").read()
    print(f"{name}: {len(raw)} bytes  sha256={hashlib.sha256(raw).hexdigest()[:16]}")

print("\n=== backend identity (local) ===")
print("backend_name :", local["backend_name"])
print("backend_version:", local["backend_version"])
print("n_qubits     :", local["n_qubits"])
print("sample_name  :", local.get("sample_name"))
print("processor_type:", local.get("processor_type"))
print("online_date  :", local.get("online_date"))

L = edges_of(local)
G = edges_of(gh)
nq = local["n_qubits"]

print("\n=== edge lists ===")
print("local  count:", len(L))
print("github count:", len(G))
print("identical ordered lists:", L == G)
print("identical as undirected sets:", normalize(L) == normalize(G))
print("github n_qubits:", gh["n_qubits"], "backend_name:", gh["backend_name"])

# bidirectional verification: Qiskit backends list coupling in both directions
pairs2 = [(a, b) for a, b in L]
rev = {(a, b) for a, b in pairs2}
bidir = all((b, a) in rev for a, b in pairs2)
print("every edge present in both directions:", bidir)

und = sorted(normalize(L))
print("undirected unique edges:", len(und))

# structural sanity: connected? no self loops? no duplicates?
print("self loops:", [e for e in L if e[0] == e[1]])
print("duplicate directed edges:", len(L) - len(set(map(tuple, L))))
print("all qubits touched:", sorted(set([q for a, b in L for q in (a, b)])) == list(range(nq)))

# connectivity via BFS over undirected graph
adj = {i: set() for i in range(nq)}
for a, b in und:
    adj[a].add(b)
    adj[b].add(a)
seen, stack = {0}, [0]
while stack:
    v = stack.pop()
    for w in adj[v]:
        if w not in seen:
            seen.add(w)
            stack.append(w)
print("connected (BFS reaches all):", len(seen) == nq, f"({len(seen)}/{nq})")

# coords check: geometric adjacency vs coupling edges
coords = local["coords"]
print("\n=== coords ===")
print("n coords:", len(coords))
geo_edges = set()
for i in range(nq):
    for j in range(i + 1, nq):
        dx = abs(coords[i][0] - coords[j][0])
        dy = abs(coords[i][1] - coords[j][1])
        if (dx, dy) in {(2, 0), (1, 1)}:
            geo_edges.add((i, j))
print("edges implied by coords (dist 2 horiz / diag):", len(geo_edges))
print("coord-implied edges == coupling edges:", geo_edges == normalize(L))

deg = degrees(und, nq)
dist = {}
for v in deg.values():
    dist[v] = dist.get(v, 0) + 1
print("\n=== degree distribution (undirected) ===")
print("degree -> #qubits:", dict(sorted(dist.items())))
print("sum of degrees:", sum(deg.values()), "= 2 *", len(und))
print("qubits with degree 1:", sorted([q for q, d in deg.items() if d == 1]))
print("min/max degree:", min(deg.values()), max(deg.values()))

out = {
    "source": SRC_GITHUB,
    "n_qubits": nq,
    "backend_name": local["backend_name"],
    "backend_version": local["backend_version"],
    "processor_type": local.get("processor_type"),
    "sample_name": local.get("sample_name"),
    "edge_count": len(L),
    "undirected_edge_count": len(und),
    "degree_distribution": {str(k): v for k, v in sorted(dist.items())},
    "coords": coords,
    "edges": L,
}
with open(os.path.join(HERE, "eagle127_edges.json"), "w", encoding="utf-8") as f:
    json.dump(out, f, indent=1)
print("\nwrote eagle127_edges.json")

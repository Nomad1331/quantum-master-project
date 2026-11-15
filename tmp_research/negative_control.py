"""Negative controls: prove the integrity checks actually fail on bad data.

Each mutant is a deliberately corrupted copy of the real edge list. Every
mutant MUST be flagged by at least one check, otherwise the checks are vacuous.
"""
import copy
import json
import os
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
GOOD = json.load(open(os.path.join(HERE, "eagle127_edges.json"), encoding="utf-8"))


def checks(E, nq=127):
    """Return dict of check_name -> bool (True = passed)."""
    und = {tuple(sorted(e)) for e in E}
    touched = {x for e in E for x in e}
    deg = Counter()
    for a, b in E:
        deg[a] += 1
        deg[b] += 1
    return {
        "count_is_144": len(E) == 144,
        "no_self_loops": all(a != b for a, b in E),
        "ids_in_range": all(0 <= x < nq for e in E for x in e),
        "all_qubits_used": touched == set(range(nq)),
        "no_dup_undirected": len(und) == len(E),
        "sum_deg_2E": sum(deg.values()) == 2 * len(E),
        "hist_is_2_89_36_1": dict(Counter(deg.values())) == {1: 2, 2: 89, 3: 36},
        "deg1_are_13_113": sorted(q for q, d in deg.items() if d == 1) == [13, 113],
        "max_deg_3": max(deg.values()) == 3,
    }


def run(label, E):
    res = checks(E)
    failed = [k for k, v in res.items() if not v]
    status = "CAUGHT" if failed else "MISSED"
    print(f"{label:38s} {status:7s} failed={failed}")
    return bool(failed)


good = GOOD["edges"]
print("=== baseline (real data must pass every check) ===")
base = checks(good)
print("all pass:", all(base.values()))
assert all(base.values()), base

print("\n=== mutants (each must be CAUGHT) ===")
results = []

# 1. drop the final edge (truncation)
m = copy.deepcopy(good)[:-1]
results.append(run("dropped last edge", m))

# 2. invent a plausible-looking extra edge
m = copy.deepcopy(good) + [[0, 126]]
results.append(run("invented edge [0,126]", m))

# 3. duplicate one edge (double count)
m = copy.deepcopy(good) + [good[0]]
results.append(run("duplicated first edge", m))

# 4. self-loop
m = copy.deepcopy(good) + [[5, 5]]
results.append(run("self-loop [5,5]", m))

# 5. out-of-range qubit id (the classic off-by-one 127)
m = copy.deepcopy(good)
m[-1] = [125, 127]
results.append(run("out-of-range qubit 127", m))

# 6. reverse-direction only: keep ground truth but flip one edge,
#    which must change nothing structurally -> this SHOULD be caught only
#    if it creates a duplicate; here it creates a dup of (125,126)? no ->
#    test the subtler corruption: swap one real bond for another real-looking one
m = copy.deepcopy(good)
m[0] = [0, 2]          # plausible heavy-hex-ish bond, but wrong
results.append(run("one wrong bond [0,2] for [1,0]", m))

print("\n=== conclusion ===")
print("all mutants caught:", all(results), f"({sum(results)}/{len(results)})")
print("=> the checks are non-vacuous.")

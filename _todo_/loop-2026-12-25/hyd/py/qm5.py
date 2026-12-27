"""QM-5 on the shape: the twin glued by the antipodal map (x joined to its twin's -x) against the plain twin (x to twin's x).
Each graph level's parity under x -> -x, and where its two sheet-combinations land."""
import sys, numpy as np
sys.path.insert(0, '/home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/py')
from polytopes import poly, graph
from targets import MADELUNG
X = poly('600-cell'); A = graph(X); n = len(X)
P = np.zeros((n, n))
for i in range(n): P[i, int(np.argmin(np.linalg.norm(X + X[i], axis=1)))] = 1
w2 = np.concatenate([X[:, 3] ** 2] * 2)
def groups(H, eps=1e-4):
    e, v = np.linalg.eigh(H); g = []
    for i, x in enumerate(e):
        if g and x - g[-1][1] < eps: g[-1][1] = x; g[-1][2].append(i)
        else: g.append([x, x, [i]])
    return e, v, g
e, v, g = groups(-A)
print('600-cell levels (energy, mult, parity under -x):', [(round(lo, 3), len(ix), round(float(np.mean([v[:, i] @ P @ v[:, i] for i in ix])), 2)) for lo, hi, ix in g][:9])
for name, J in [('plain twin', np.eye(n)), ('antipodal twin', P)]:
    T = np.block([[A, J], [J, A]])
    for delta in [0, .3]:
        e, v, g = groups(-T + np.diag(delta * w2))
        print(f'{name}, pole {delta}: first 14 (energy, mult):', [(round(lo, 3), len(ix)) for lo, hi, ix in g][:14])

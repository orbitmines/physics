"""§21 other joins between the twin sheets: point x of sheet 0 joined to g·x of sheet 1 (left multiplication by a fixed point g
of the 600-cell, read as a quaternion; g = 1 is the plain twin). Writes derived/twist_<order>.json (the permutation) for
js/modes.mjs TWIST=, and prints each twisted twin's levels (shape) for S3 and RP3."""
import json, os, numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived')
S = json.load(open(os.path.join(D, 's3.json'))); X = np.array(S['X']); n = len(X)
def qmul(a, b):
    w1, x1, y1, z1 = a; w2, x2, y2, z2 = b
    return np.array([w1*w2 - x1*x2 - y1*y2 - z1*z2, w1*x2 + x1*w2 + y1*z2 - z1*y2, w1*y2 - x1*z2 + y1*w2 + z1*x2, w1*z2 + x1*y2 - y1*x2 + z1*w2])
def order(q):
    p = q.copy(); k = 1
    while np.linalg.norm(p - [1, 0, 0, 0]) > 1e-6: p = qmul(q, p); k += 1
    return k
A = np.zeros((n, n))
for a, b in S['E']: A[a, b] = A[b, a] = 1
gs = {}
for i in range(n):
    k = order(X[i]); gs.setdefault(k, i)
def levels(M, top=12):
    e = np.round(np.linalg.eigvalsh(M)[::-1], 4); out = []
    for x in e:
        if out and abs(out[-1][0] - x) < 1e-3: out[-1][1] += 1
        else: out.append([x, 1])
    return out[:top]
res = {}
for k in sorted(gs):
    g = X[gs[k]]; perm = [int(np.argmin(np.linalg.norm(X - qmul(g, X[i]), axis=1))) for i in range(n)]
    P = np.zeros((n, n)); P[np.arange(n), perm] = 1
    M = np.block([[A, P], [P.T, A]]); lv = levels(M)
    json.dump(perm, open(os.path.join(D, f'twist_{k}.json'), 'w')); res[k] = [m for _, m in lv]
    print(f'twist by g of order {k:2d}: level multiplicities {[m for _, m in lv]}')
json.dump(res, open(os.path.join(D, 'twist_levels.json'), 'w'))

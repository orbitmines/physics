"""RP3 = the 600-cell with antipodes identified (60 points, 12 ways each): written as derived/rp3.json in s3.json's form
(X: one representative per pair, w >= 0, ties broken by the first nonzero coordinate; E: the 360 links)."""
import json, os, numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived')
S = json.load(open(os.path.join(D, 's3.json'))); X = np.array(S['X']); n = len(X)
def canon(v):
    for c in v[::-1]:
        if abs(c) > 1e-9: return v if c > 0 else -v
rep = {}; R = []
for i in range(n):
    c = canon(X[i]); key = tuple(np.round(c, 6))
    if key not in rep: rep[key] = len(R); R.append(c)
cls = [rep[tuple(np.round(canon(X[i]), 6))] for i in range(n)]
E = sorted({tuple(sorted((cls[a], cls[b]))) for a, b in S['E']})
assert len(R) == 60 and len(E) == 360, (len(R), len(E))
deg = np.bincount(np.array(E).ravel()); assert (deg == 12).all()
json.dump(dict(X=np.array(R).tolist(), E=[list(e) for e in E]), open(os.path.join(D, 'rp3.json'), 'w'))
A = np.zeros((60, 60))
for a, b in E: A[a, b] = A[b, a] = 1
e = np.round(np.linalg.eigvalsh(A)[::-1], 4); vals, cnt = np.unique(e, return_counts=True); print('RP3 levels', list(zip(vals[::-1], cnt[::-1])))

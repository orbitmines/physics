"""§31: writes a weighted class join as a nucleus graph: class c joined with k_c parallel ways (k_c join edits between the same two
points; Space.ts rejoin makes each join a way of its own). pair[v] entries [u, u', i]: the i-th way to u continues straight onto
the i-th way to u'. args: name re:k re:k ...   e.g. w122 0.809:1 0.5:2 -0.309:2"""
import json, os, sys, numpy as np, contextlib, io
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'derived')
with contextlib.redirect_stdout(io.StringIO()): exec(open(os.path.join(H, 'classes.py')).read().split("re = np.round")[0])
e0 = int(np.argmax(Y[:, 0])); inv = [int(np.where(mul[a] == e0)[0][0]) for a in range(n)]
name = sys.argv[1]; spec = [(float(a.split(':')[0]), int(a.split(':')[1])) for a in sys.argv[2:]]
gens = [(i, k) for r, k in spec for i in range(n) if abs(Y[i, 0] - r) < 2e-3]
E = []; pair = [[] for _ in range(n)]
for x in range(n):
    for g, k in gens:
        y = int(mul[x, g])
        for i in range(k):
            if x < y or (x == y): E.append([x, y])
            pair[x].append([y, int(mul[x, inv[g]]), i])
# self-inverse classes (-1): x*g = x*g^-1, one edge per pair of points per copy
E = [e for e in E if e[0] != e[1]]
for g, k in gens:
    if inv[g] == g:
        for x in range(n):
            y = int(mul[x, g])
            if x > y:
                for i in range(k): E.append([y, x])
deg = np.bincount(np.array(E).ravel(), minlength=n); assert len(set(deg)) == 1, set(deg)
json.dump(dict(X=X.tolist(), E=E, pair=pair, weights={str(r): k for r, k in spec}), open(os.path.join(D, f'{name}.json'), 'w'))
print(name, 'degree', deg[0], 'links (ways)', len(E))

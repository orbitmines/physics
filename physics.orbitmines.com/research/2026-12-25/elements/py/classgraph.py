"""§27: writes a class-union space as a nucleus graph (derived/<name>.json in s3.json's form): x joined to x*c for every c in the
named conjugacy classes of 2I (by real part). The points keep s3.json's coordinates, so the gluing into the lattice is the same.
args: name re1 re2 ...   (e.g. cls44 0.809 0.5 -0.309)"""
import json, os, sys, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'derived')
exec(open(os.path.join(H, 'classes.py')).read().split("re = np.round")[0])
name, res = sys.argv[1], [float(a) for a in sys.argv[2:]]
members = [i for i in range(n) if any(abs(Y[i, 0] - r) < 2e-3 for r in res)]
E = sorted({tuple(sorted((x, int(mul[x, c])))) for x in range(n) for c in members})
deg = np.bincount(np.array(E).ravel(), minlength=n); assert len(set(deg)) == 1, set(deg)
json.dump(dict(X=X.tolist(), E=[list(e) for e in E]), open(os.path.join(D, f'{name}.json'), 'w'))
print(name, 'degree', deg[0], 'links', len(E))

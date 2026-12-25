"""§29: every union of 2I's conjugacy classes (255, mask over the classes of real part .809 .5 .309 0 -.309 -.5 -.809 -1 in that bit
order) written as a nucleus graph with its straight-on pairs, for the direct search on the rays (js/batch13.sh). Into
~/Desktop/orbitmines/scratch-elements-pics/derived/graphs/cu<mask>.json (scratch: 255 files)."""
import json, os, numpy as np, contextlib, io
H = os.path.dirname(os.path.abspath(__file__)); OUT = '/home/fadi/Desktop/orbitmines/scratch-elements-pics/derived/graphs/'; os.makedirs(OUT, exist_ok=True)
with contextlib.redirect_stdout(io.StringIO()): exec(open(os.path.join(H, 'classes.py')).read().split("re = np.round")[0])
e0 = int(np.argmax(Y[:, 0])); inv = [int(np.where(mul[a] == e0)[0][0]) for a in range(n)]
RE = [0.809, 0.5, 0.309, 0.0, -0.309, -0.5, -0.809, -1.0]
for mask in range(1, 256):
    gens = [i for i in range(n) if any(abs(Y[i, 0] - RE[k]) < 2e-3 for k in range(8) if mask >> k & 1)]
    E = sorted({tuple(sorted((x, int(mul[x, g])))) for x in range(n) for g in gens})
    pair = [[[int(mul[x, g]), int(mul[x, inv[g]])] for g in gens] for x in range(n)]
    json.dump(dict(X=X.tolist(), E=[list(e) for e in E], pair=pair, degree=len(gens)), open(OUT + f'cu{mask}.json', 'w'))
print('written 255')

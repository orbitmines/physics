"""§41: Demkov-Ostrovsky on the rays. Within each twin family (an eigenspace of the twin 600-cell), the blocks of l about the
gluing's axis w are the eigenspaces of w^2 restricted to the family (w^2 is SO(3)-invariant about w, so it is diagonal in l; larger
l sits nearer the equator, so a smaller <w^2>). Madelung within an n + l group: larger l first, so ascending <w^2> (the pole sign of
§31, as a shape order). The reading: the steady-state fluctuations (cent: spectrum mean frequency, low first; relax: one-tick
autocorrelation, high first) per block. Families ordered with the uniform ones apart (first, §40) and then by the reading; inside each
family the blocks by the reading. Scored on the Madelung ends (MAD, of 20) and wrong ends. Radial gluing: raw 9s_T; stereographic: 9z_T.
Writes derived/do41.json."""
import json, os, glob, sys, numpy as np
from itertools import combinations
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import modes6 as m
A, X = m.adj('cls12'); n = len(A); M = np.block([[A, np.eye(n)], [np.eye(n), A]]); F = m.fams(M)
w2 = np.concatenate([X[:, 3] ** 2, X[:, 3] ** 2])
def blocks(B):
    e, U = np.linalg.eigh(B.T @ (w2[:, None] * B)); out = []; i = 0
    while i < len(e):
        j = i
        while j < len(e) and abs(e[j] - e[i]) < 1e-6: j += 1
        out.append((float(e[i:j].mean()), B @ U[:, i:j])); i = j
    return out   # ascending <w^2>
fam_blocks = [blocks(B) for _, B in F]
uniform = [k for k, (_, B) in enumerate(F) if B.shape[1] == 1 and np.allclose(np.abs(B[:, 0]), np.abs(B[0, 0]))]
def runs(prefix):
    out = []
    for f in sorted(glob.glob(m.RAW + prefix + '_*.json')):
        d = json.load(open(f)); T = max(map(int, d['perv'])); out.append(np.array([d['perv'][str(t)] for t in range(1, T + 1)], float))
    return out
def cent(R, B):
    S = 0
    for v in R: c = v[149:400] @ B; c = c - c.mean(0); S = S + (np.abs(np.fft.rfft(c, axis=0)) ** 2).sum(1)
    f = np.fft.rfftfreq(251); return float((S[1:] * f[1:]).sum() / S[1:].sum())
def relax(R, B): return float(-np.mean([(lambda c: (c[1:] * c[:-1]).sum() / (c * c).sum())(v[149:400] @ B - (v[149:400] @ B).mean(0)) for v in R]))
def tau(order):   # Kendall tau of an order against ascending <w^2> (index order)
    p = [(1 if a < b else -1) for a, b in combinations(order, 2)]; return sum(p) / len(p) if p else None
def evaluate(R, fn):
    fv = [fn(R, B) for _, B in F]; rest = [k for k in np.argsort(fv) if k not in uniform]; famorder = sorted(uniform) + rest
    dims, taus, within = [], [], []
    for k in famorder:
        bl = fam_blocks[k]; o = list(np.argsort([fn(R, B) for _, B in bl])); within.append(o)
        if len(o) > 1: taus.append(tau(o))
        dims += [bl[i][1].shape[1] for i in o]
    s = m.score(dims); return dict(mad=s['mad'], wrong=s['wrong'], cum=s['cum'], tau_within=float(np.mean(taus)), taus=taus)
res = {}
shape_dims = sum([[B.shape[1] for _, B in fam_blocks[k]] for k in range(len(F))], []); s = m.score(shape_dims)
res['shape, ascending <w^2> inside'] = dict(mad=s['mad'], wrong=s['wrong'], cum=s['cum'])
s = m.score(sum([[B.shape[1] for _, B in fam_blocks[k][::-1]] for k in range(len(F))], [])); res['shape, descending <w^2> inside'] = dict(mad=s['mad'], wrong=s['wrong'], cum=s['cum'])
for nm, pre in (('radial', '9s_T'), ('stereo', '9z_T')):
    R = runs(pre)
    if not R: continue
    for rd, fn in (('cent', cent), ('relax', relax)):
        res[f'{nm} {rd} ({len(R)} seeds)'] = evaluate(R, fn)
        res[f'{nm} {rd} halves'] = [evaluate(R[0::2], fn)['mad'], evaluate(R[1::2], fn)['mad']]
for k, v in res.items(): print(k, {a: (round(b, 2) if isinstance(b, float) else b) for a, b in v.items()} if isinstance(v, dict) else v)
json.dump(res, open(os.path.join(H, '..', 'derived', 'do41.json'), 'w'), indent=1)

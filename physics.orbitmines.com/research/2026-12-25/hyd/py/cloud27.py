# the cloud outside the nucleus per rung: radial profile and angular power (l = 0..4) of the lattice's net polarity, per window
import json, sys, numpy as np
from scipy.special import sph_harm
sys.path.insert(0, '/tmp/claude-1000/s/682900924797/scratchpad/hyd/py'); from subs import cycles
H = '/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
WIN = [(14, 23), (28, 37), (54, 63), (80, 89), (106, 115)] if __import__('os').environ.get('CA') else [(14, 23), (40, 49), (66, 75), (92, 101), (120, 129)]
def basis(P, L=4):
    r = np.linalg.norm(P, axis=1); th = np.arccos(np.clip(P[:, 2] / r, -1, 1)); ph = np.arctan2(P[:, 1], P[:, 0]); cols, lab = [], []
    for l in range(L + 1):
        for m in range(-l, l + 1):
            Y = sph_harm(abs(m), l, ph, th); cols.append(np.sqrt(2) * (Y.imag if m < 0 else Y.real) if m else Y.real); lab.append((l, m))
    return np.array(cols).T, lab, r
out = {}
for n in sys.argv[1:]:
    rs = json.load(open(H + f'rsnap_{n}.json')); cyc = cycles(rs[0])
    for r in rs:
        P = np.array(r['cpos'], float); B, lab, R = basis(P); bins = np.round(R * 4) / 4
        for k, (a, b) in enumerate(WIN):
            if k >= len(r['cloud']) or r['cloud'][k] is None: continue
            v = np.array(r['cloud'][k]); t = b
            whole = sum(all(r['pairlog2'][str(t)][i][0] > 6 and r['pairlog2'][str(t)][i][1] > 6 for i in c) for c in cyc) if str(t) in r['pairlog2'] else -1
            pw = np.zeros(5)
            for sh in np.unique(bins):   # per shell, fit Y_lm, sum power
                m = bins == sh
                if m.sum() < 30: continue
                c, *_ = np.linalg.lstsq(B[m], v[m], rcond=None)
                for (l, mm), x in zip(lab, c): pw[l] += x * x * m.sum()
            prof = [float(v[(R > lo) & (R <= lo + .5)].mean()) for lo in np.arange(1.5, 4.3, .5)]
            out.setdefault(n, []).append((r['seed'], k, whole, pw / pw.sum(), prof))
for n, rows in out.items():
    print('==', n)
    for sd, k, w, pw, prof in rows: print(f' seed {sd} win {k} whole {w:4d}  l-power ' + ' '.join(f'{x:.3f}' for x in pw) + '  radial ' + ' '.join(f'{x:+.2f}' for x in prof))

"""§40: the steady-state frequency readings (cent: mean fluctuation frequency, lowest first; relax: one-tick autocorrelation,
highest first; py/readings8.py) with the uniform families counted two ways, side by side:
  as a state  - every family ordered by the reading (as §35);
  apart       - the uniform families (one value on each sheet: the nucleus's total +, its charge) set first, in the shape's order,
                and only the other families ordered by the reading.
Uncertainty: 400 bootstrap resamples of the world seeds; reported as the share of resamples that give each count, and the halves.
Scores: twin, Madelung ends hit (of 20) / wrong; one sheet, noble gases (of 7) / wrong. Writes derived/uniform9.json."""
import json, os, sys, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import modes6 as m
src = open(os.path.join(H, 'readings8.py')).read().split("res = {}")[0].replace("os.path.abspath(__file__)", repr(os.path.join(H, 'readings8.py')))
exec(src)
def fams(kind, gr='cls12'):
    A, X = m.adj(gr); n = len(A); M = A if kind == 'O' else np.block([[A, np.eye(n)], [np.eye(n), A]]); return m.fams(M), m.fams(A)
SP = [('twin, radial', 'T', 'cls12', '9s_T'), ('twin, shuffled', 'T', 'cls12', '9t_T'), ('twin, main16 hand-back', 'T', 'cls12', '9u_T'),
      ('one sheet, radial', 'O', 'cls12', '9s_O'), ('one sheet, shuffled', 'O', 'cls12', '9t_O'), ('cls44', 'O', 'cls44', '9s_C'), ('w122', 'O', 'w122', '9s_W')]
def per_run(R, F):   # per run and family: the spectrum's power-weighted frequency sums and the one-tick autocorrelation
    f = np.fft.rfftfreq(251); PF = np.zeros((len(R), len(F))); P0 = np.zeros((len(R), len(F))); AC = np.zeros((len(R), len(F)))
    for j, v in enumerate(R):
        for k, (_, B) in enumerate(F):
            c = (v[149:400] @ B); c = c - c.mean(0); P = (np.abs(np.fft.rfft(c, axis=0)) ** 2).sum(1)
            PF[j, k] = (P[1:] * f[1:]).sum(); P0[j, k] = P[1:].sum(); AC[j, k] = (c[1:] * c[:-1]).sum() / max((c * c).sum(), 1e-30)
    return PF, P0, AC
def stat_of(pr, idx, kind):   # lowest first
    PF, P0, AC = pr
    return PF[idx].sum(0) / P0[idx].sum(0) if kind == 'cent' else -AC[idx].mean(0)
rng = np.random.default_rng(9); res = {}
for name, kd, gr, pre in SP:
    twin = kd == 'T'; F, _ = fams(kd, gr); dims = [B.shape[1] for _, B in F]; R = runs(pre)
    uni = [i for i, (_, B) in enumerate(F) if B.shape[1] == 1 and np.ptp(np.abs(B[:, 0])) < 1e-9]
    row = dict(seeds=len(R), uniform=uni); pr = per_run(R, F); J = list(range(len(R)))
    for kind in ('cent', 'relax'):
        def order(idx, apart):
            v = stat_of(pr, np.array(idx), kind); o = list(np.argsort(v))
            return (uni + [i for i in o if i not in uni]) if apart else o
        for apart in (False, True):
            key = f"{kind}, {'apart' if apart else 'as a state'}"
            sc = lambda o: tuple(score([dims[i] for i in o], twin))
            allo = sc(order(J, apart)); hv = [sc(order(J[0::2], apart)), sc(order(J[1::2], apart))]
            boots = {}
            for _ in range(400):
                b = sc(order(list(rng.integers(0, len(R), len(R))), apart)); boots[b] = boots.get(b, 0) + 1
            row[key] = dict(all=allo, halves=hv, bootstrap={f'{a}/{b}': round(c / 400, 3) for (a, b), c in sorted(boots.items(), key=lambda x: -x[1])})
            print(f"{name:24s} ({len(R):2d}) {key:18s} {allo[0]}/{allo[1]}  halves {hv[0][0]}/{hv[0][1]} {hv[1][0]}/{hv[1][1]}  bootstrap {dict(list(row[key]['bootstrap'].items())[:3])}")
    row['shape'] = tuple(score(dims, twin)); res[name] = row
json.dump(res, open(os.path.join(m.D, 'uniform9.json'), 'w'), indent=0, default=int)

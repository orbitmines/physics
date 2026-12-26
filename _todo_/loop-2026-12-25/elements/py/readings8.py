"""§35-38 (round eight): more readings of the level order, on the rays, with hand-back (js/batch16.sh; raw runs 9*_ in
~/Desktop/orbitmines/scratch-elements-pics/derived/modes/). Families = eigenspaces of the nucleus graph (twin T or one sheet O).
  spec / spec-   steady state (9s, t 150-400): each family's fluctuation power spectrum; its peak frequency, lowest (highest) first
  cent / cent-   the same, by the spectrum's mean frequency (no ties: the readings by peak are all one bin, see below)
  relax          the same runs: each family's one-tick autocorrelation, highest (slowest to change) first
  kick / kick-   after a small kick (9k, kicked minus unkicked, t 201-320): each family's dominant response frequency, lowest (highest) first
  drive / drive- periodic drive at periods 2..20 (9d + / 9m -): each family's best-absorbed period (absorption per state over t 150-300,
                 each family's row normalised), longest (shortest) period first
  phase          twin only: the sheets as a pair. For each level k of one sheet, the correlation c_k of the two sheets' fluctuations and
                 their lag; k by |lag| then by |c_k| (most locked first); within k, the twin family that c_k's sign favours first
Ties (families with the same peak bin or best period) are broken AGAINST the shape order, so a tie never helps.
Scores: twin, Madelung ends hit (of 20) / wrong ends up to 60; one sheet, noble gases (of 7) / wrong. Writes derived/readings8.json."""
import json, os, glob, sys, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import modes6 as m
RAW = m.RAW
def runs(prefix):
    fs = sorted(glob.glob(RAW + prefix + '_*.json')); out = []
    for f in fs:
        d = json.load(open(f)); T = max(map(int, d['perv'])); out.append(np.array([d['perv'][str(t)] for t in range(1, T + 1)], float))
    return out
def fams(kind):
    A, X = m.adj('cls12'); n = len(A); M = A if kind == 'O' else np.block([[A, np.eye(n)], [np.eye(n), A]]); return m.fams(M), m.fams(A)
def score(dims, twin): s = m.score(dims); return [s['mad'], s['wrong']] if twin else [s['noble'], s['wrong']]
def spectra(R, F, t0, t1):
    out = []
    for _, B in F:
        S = 0
        for v in R:
            c = v[t0:t1] @ B; c = c - c.mean(0); S = S + (np.abs(np.fft.rfft(c, axis=0)) ** 2).sum(1)
        out.append(S / len(R))
    f = np.fft.rfftfreq(t1 - t0); return f, np.array(out)
res = {}
SPACES = [('T', 'T', 'cls12', '9s_T', '9k_T', '_T'), ('O', 'O', 'cls12', '9s_O', '9k_O', '_O'), ('T shuffled', 'T', 'cls12', '9t_T', None, None),
          ('O shuffled', 'O', 'cls12', '9t_O', None, None), ('T main16', 'T', 'cls12', '9u_T', None, None), ('cls44', 'O', 'cls44', '9s_C', None, None),
          ('w122', 'O', 'w122', '9s_W', None, None)]
def fams(kind, gr='cls12'):
    A, X = m.adj(gr); n = len(A); M = A if kind == 'O' else np.block([[A, np.eye(n)], [np.eye(n), A]]); return m.fams(M), m.fams(A)
for sp, kd, gr, spre, kpre, dsuf in SPACES:
    twin = kd == 'T'; F, F1 = fams(kd, gr); dims = [B.shape[1] for _, B in F]; row = dict(dims=dims, shape=score(dims, twin)); orders = {}
    S = runs(spre); K = runs(kpre) if kpre else []
    def halves(fn, R): return [fn(R), fn(R[0::2]), fn(R[1::2])]
    def peaks(R, t0, t1): f, P = spectra(R, F, t0, t1); return f[1:][np.argmax(P[:, 1:], 1)]
    if S: row['spec_peaks'] = peaks(S, 149, 400).round(4).tolist()
    if K: row['kick_peaks'] = peaks(K, 200, 320).round(4).tolist()
    for nm, fn in (('spec', lambda R: (lambda f, P: np.argsort(f[1:][np.argmax(P[:, 1:], 1)] - 1e-9 * np.arange(len(F))))(*spectra(R, F, 149, 400))),
                   ('cent', lambda R: (lambda f, P: np.argsort((P[:, 1:] * f[1:]).sum(1) / P[:, 1:].sum(1)))(*spectra(R, F, 149, 400))),
                   ('relax', lambda R: np.argsort(-np.array([np.mean([(lambda c: (c[1:] * c[:-1]).sum() / (c * c).sum())((v[149:400] @ B) - (v[149:400] @ B).mean(0)) for v in R]) for _, B in F]))),
                   ('kick', lambda R: (lambda f, P: np.argsort(f[1:][np.argmax(P[:, 1:], 1)] - 1e-9 * np.arange(len(F))))(*spectra(R, F, 200, 320))),
                   ('kcent', lambda R: (lambda f, P: np.argsort((P[:, 1:] * f[1:]).sum(1) / P[:, 1:].sum(1)))(*spectra(R, F, 200, 320)))):
        R = S if nm not in ('kick', 'kcent') else K
        if not R: continue
        os_ = halves(fn, R); orders[nm] = os_; orders[nm + '-'] = [o[::-1] for o in os_]
    PER = [2, 3, 4, 5, 6, 8, 10, 13, 16, 20]
    for sg, pre in (('+', '9d'), ('-', '9m')):
        Rs = {P: runs(f'{pre}{P}{dsuf}') for P in PER} if dsuf else {}
        if not Rs or not all(Rs.values()): continue
        def drive(sel):
            Ab = np.array([[np.mean([((v[149:300] @ B) ** 2).sum(1).mean() / B.shape[1] for v in sel(Rs[P])]) for _, B in F] for P in PER])   # periods x families
            best = np.array(PER)[np.argmax(Ab / Ab.mean(0), 0)]; return np.argsort(-best - 1e-6 * np.arange(len(F)))
        Ab = np.array([[np.mean([((v[149:300] @ B) ** 2).sum(1).mean() / B.shape[1] for v in Rs[P]]) for _, B in F] for P in PER]); row['drive_best' + sg] = np.array(PER)[np.argmax(Ab / Ab.mean(0), 0)].tolist(); row['drive_abs' + sg] = Ab.round(4).tolist()
        os_ = [drive(lambda R: R), drive(lambda R: R[0::2]), drive(lambda R: R[1::2])]; orders['drive' + sg] = os_; orders['drive' + sg + '-'] = [o[::-1] for o in os_]
        def dcent(sel):   # the absorption-weighted mean drive period, longest first
            Ab = np.array([[np.mean([((v[149:300] @ B) ** 2).sum(1).mean() / B.shape[1] for v in sel(Rs[P])]) for _, B in F] for P in PER]); w = Ab / Ab.sum(0)
            return np.argsort(-(np.array(PER)[:, None] * w).sum(0))
        os_ = [dcent(lambda R: R), dcent(lambda R: R[0::2]), dcent(lambda R: R[1::2])]; orders['dcent' + sg] = os_; orders['dcent' + sg + '-'] = [o[::-1] for o in os_]
    if twin and S and gr == 'cls12':
        n = len(F1[0][1]); lev = [(e, B) for e, B in F1]
        def phase(R):
            stat = []
            for e, B in lev:
                a = np.concatenate([v[149:400, :n] @ B for v in R]); b = np.concatenate([v[149:400, n:] @ B for v in R]); a = a - a.mean(0); b = b - b.mean(0)
                c = (a * b).sum() / np.sqrt((a * a).sum() * (b * b).sum()); lags = range(-5, 6)
                cc = [np.sum(np.concatenate([(v[149 + 5 + L:395 + L, :n] @ B) * (v[154:395, n:] @ B) for v in R])) for L in lags]; stat.append((c, list(lags)[int(np.argmax(np.abs(cc)))]))
            # twin families: eigenvalue e+1 (sheets together) and e-1 (opposite); map each to its level and sign
            fam_of = {}
            for i, (E, B) in enumerate(F):
                for j, (e, _) in enumerate(lev):
                    for sgn in (1, -1):
                        if abs(E - (e + sgn)) < 1e-6 and (np.abs(B[:n] - sgn * B[n:]).max() < 1e-6): fam_of.setdefault((j, sgn), []).append(i)
            seq = []
            for j in sorted(range(len(lev)), key=lambda j: (abs(stat[j][1]), -abs(stat[j][0]))):
                first = 1 if stat[j][0] > 0 else -1
                for sgn in (first, -first): seq += [i for i in fam_of.get((j, sgn), []) if i not in seq]
            seq += [i for i in range(len(F)) if i not in seq]; return np.array(seq), stat
        ph = [phase(S), phase(S[0::2]), phase(S[1::2])]; orders['phase'] = [p[0] for p in ph]; row['phase_stats'] = [(float(c), int(l)) for c, l in ph[0][1]]
    for nm, os_ in orders.items():
        row[nm] = dict(all=score([dims[i] for i in os_[0]], twin), halves=[score([dims[i] for i in o], twin) for o in os_[1:]], tau=m.tau(list(os_[0]), list(range(len(F)))), dims=[dims[i] for i in os_[0]][:10])
    res[sp] = row
    print(f"{sp:10s} shape {row['shape'][0]}/{row['shape'][1]} | " + '  '.join(f"{nm} {row[nm]['all'][0]}/{row[nm]['all'][1]} ({row[nm]['halves'][0][0]}/{row[nm]['halves'][0][1]},{row[nm]['halves'][1][0]}/{row[nm]['halves'][1][1]}) tau {row[nm]['tau']:+.2f}" for nm in orders))
    print('   peak freq per family (spec):', row.get('spec_peaks'), ' kick:', row.get('kick_peaks'), ' best drive period +:', row.get('drive_best+'), ' -:', row.get('drive_best-'))
    if 'phase_stats' in row: print('   sheets per level (c, lag):', [(round(c, 2), l) for c, l in row['phase_stats'][:9]])
json.dump(res, open(os.path.join(m.D, 'readings8.json'), 'w'), indent=0, default=lambda x: x.tolist() if hasattr(x, 'tolist') else int(x))

"""§32 (round seven): the level order read from the rays in every way permuted (js/batch14.sh, batch12.sh; raw runs in
~/Desktop/orbitmines/scratch-elements-pics/derived/modes/). Each reading turns runs into an order of the space's families, the
first being the lowest state:
  slow    decay rate t 8-38 on plain rays (8d_/6r_), slowest first            fast    the same, fastest first
  held    a lit nucleus under hand-back (8h_): + per state over t 80-120 (lit minus unlit), most first
  fill    nothing lit, hand-back, a world seed per start (8g_; batch15): + per state over t 80-120, most first   fill-   the same, least first
  appear  the same runs: the tick each family first reaches half its t 80-120 level, earliest first; appear- latest first
  e-rem   electrons lit at t 6 (8e_) against the same seeds without (8h_): the share of each family's + removed over t 10-40,
          most removed first                                                    e-keep  least removed first
Scores: on the twin, Madelung ends hit (of 20) and wrong ends, up to 60; on one sheet the noble gases (of 7) and wrong ends.
Noise: the same reading on the two halves of the starts. Writes derived/readings7.json."""
import json, os, glob, sys, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import modes6 as m
RAW = m.RAW
def load(prefix):
    fs = sorted(glob.glob(RAW + prefix + '_*.json'), key=lambda f: int(f.rsplit('_', 1)[1][:-5]))
    if not fs: return None, None
    ds = [json.load(open(f)) for f in fs]; T = max(map(int, ds[0]['perv']))
    return ds[0], {int(f.rsplit('_', 1)[1][:-5]): np.array([d['perv'][str(t)] for t in range(1, T + 1)], float) for f, d in zip(fs, ds)}
def fam_of(d0):
    A, X = m.adj(d0['graph']); n = len(A); M = A if d0['kind'] == 'S3' else np.block([[A, np.eye(n)], [np.eye(n), A]]); return m.fams(M)
def energy(runs, F, keys):   # ticks x families, per state, mean over the runs named
    return np.mean([np.stack([((runs[k] @ B) ** 2).sum(1) / B.shape[1] for _, B in F], 1) for k in keys], 0)
def orders(d0, runs, F, keys, kind, base=None):
    E = energy(runs, F, keys)
    if kind in ('slow', 'fast'):
        t = np.arange(8, 39); r = np.array([-np.polyfit(t, np.log(np.maximum(E[t - 1, k], 1e-30)), 1)[0] for k in range(len(F))]); o = np.argsort(r)
        return o if kind == 'slow' else o[::-1]
    if kind in ('held', 'fill', 'fill-'):
        v = E[79:120].mean(0); o = np.argsort(-v); return o[::-1] if kind == 'fill-' else o
    if kind in ('appear', 'appear-'):
        # the tick each family first reaches half its late level, interpolated between ticks; ties (none expected) broken AGAINST the shape
        late = E[79:120].mean(0); t = []
        for k in range(len(F)):
            j = int(np.argmax(E[:, k] >= late[k] / 2)) if late[k] > 0 else len(E) - 1
            t.append(j - (E[j, k] - late[k] / 2) / max(E[j, k] - E[j - 1, k], 1e-12) if j > 0 else 0.)
        t = np.array(t); o = np.lexsort((-np.arange(len(F)), np.round(t, 6))); return o if kind == 'appear' else o[::-1]
    if kind in ('e-rem', 'e-keep'):
        Eb = energy(base, F, keys)
        # per family, the + removed: projections of (without - with) electrons, against what is there without
        D = np.mean([np.stack([(((base[k] - runs[k]) @ B) ** 2).sum(1) / B.shape[1] for _, B in F], 1) for k in keys], 0)
        rem = D[9:40].mean(0) / np.maximum(Eb[9:40].mean(0), 1e-12); o = np.argsort(-rem); return o if kind == 'e-rem' else o[::-1]
def score(dims, twin):
    s = m.score(dims); return (s['mad'], s['wrong']) if twin else (s['noble'], s['wrong'])
SP = {'T': ('cls12', True), 'O': ('cls12', False), 'C': ('cls44', False), 'W': ('w122', False), 'W5': ('w543', False)}
res = {}
for sp, (gr, twin) in SP.items():
    for gl in ('radial', 'shuffle'):
        src = {'d': f'8d_{sp}_{gl}' if sp in ('W', 'W5') else {'T': f'6r_cls12_S3x2_{gl}', 'O': f'6r_cls12_S3_{gl}', 'C': f'6r_cls44_S3_{gl}'}[sp], 'h': f'8h_{sp}_{gl}', 'e': f'8e_{sp}_{gl}', 'f': f'8g_{sp}_{gl}'}
        L = {k: load(v) for k, v in src.items()}
        if any(L[k][0] is None for k in L): continue
        F = fam_of(L['h'][0]); dims = [B.shape[1] for _, B in F]; shape = score(dims, twin)
        row = dict(shape=shape, dims=dims)
        for kind, k in (('slow', 'd'), ('fast', 'd'), ('held', 'h'), ('fill', 'f'), ('fill-', 'f'), ('appear', 'f'), ('appear-', 'f'), ('e-rem', 'e'), ('e-keep', 'e')):
            d0, runs = L[k]; keys = sorted(set(runs) & set(L['h'][1])) if k == 'e' else sorted(runs)
            out = []
            for ks in (keys, keys[0::2], keys[1::2]):
                o = orders(d0, runs, F, ks, kind, base=L['h'][1] if k == 'e' else None); out.append((score([dims[i] for i in o], twin), m.tau(list(o), list(range(len(F)))), [dims[i] for i in o][:10]))
            row[kind] = dict(all=out[0][0], halves=[out[1][0], out[2][0]], tau=out[0][1], dims=out[0][2])
        if not twin:
            A, X = m.adj(gr); anti = [int(np.argmin(np.abs(X + X[v]).sum(1))) for v in range(len(X))]; P = np.zeros((len(X), len(X))); P[np.arange(len(X)), anti] = 1
            par = ['+' if np.trace(B.T @ P @ B) > 0 else '-' for _, B in F]; row['parity'] = par
            for kind in ('held', 'fill'):
                d0, runs = L['h' if kind == 'held' else 'f']; o = orders(d0, runs, F, sorted(runs), kind); row[kind]['parity_order'] = ''.join(par[i] for i in o)
        res[f'{sp}_{gl}'] = row
        what = 'mad/wrong' if twin else 'noble/wrong'
        print(('' if twin else f"   parity, held {row['held']['parity_order']} fill {row['fill']['parity_order']}\n") + f"{sp:2s} {gl:7s} shape {what} {shape[0]}/{shape[1]} | " + '  '.join(f"{kind} {row[kind]['all'][0]}/{row[kind]['all'][1]} ({row[kind]['halves'][0][0]}/{row[kind]['halves'][0][1]},{row[kind]['halves'][1][0]}/{row[kind]['halves'][1][1]})" for kind in ('slow', 'fast', 'held', 'fill', 'fill-', 'appear', 'appear-', 'e-rem', 'e-keep')))
json.dump(res, open(os.path.join(m.D, 'readings7.json'), 'w'), indent=0, default=lambda x: x.tolist() if hasattr(x, 'tolist') else int(x))

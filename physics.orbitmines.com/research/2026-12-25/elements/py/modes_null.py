"""Is the axial split of §12 more than noise? For each gluing/landing and reading, the measured |split| of V's degree-2 part
against 300 shuffles of V over the points (same values, no structure): the share of shuffles with a larger |split|, and with a
larger quadratic R^2 (p-values). Also each run alone: the sign per coin start (16), to see if it is stable."""
import json, os, numpy as np
import modes as M
res = json.load(open(os.path.join(M.D, 'modes.json'))); out = {}; rng = np.random.default_rng(5)
for tag in res:
    runs = M.load(tag + '_*.json'); o = {}
    for name in ('local', 'held'):
        V = M.local(runs)[1] if name == 'local' else M.held(runs); q = M.quad(V)
        null = [M.quad(rng.permutation(V)) for _ in range(300)]
        p_split = float(np.mean([abs(x['split']) >= abs(q['split']) for x in null])); p_r2 = float(np.mean([x['r2'] >= q['r2'] for x in null]))
        o[name] = dict(sign=q['sign'], p_split=p_split, p_r2=p_r2)
    # per-run held sign (one coin start each)
    o['held_signs_per_run'] = [M.quad(M.held([v]))['sign'] for v in runs]
    out[tag] = o
    print(f"{tag:20s} local sign {o['local']['sign']:+.0f} p(R2) {o['local']['p_r2']:.2f} | held sign {o['held']['sign']:+.0f} p(R2) {o['held']['p_r2']:.2f} p(split) {o['held']['p_split']:.2f} | held sign per run: +{sum(s > 0 for s in o['held_signs_per_run'])} -{sum(s < 0 for s in o['held_signs_per_run'])}")
json.dump(out, open(os.path.join(M.D, 'modes_null.json'), 'w'), indent=0)

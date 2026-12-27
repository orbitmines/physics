"""Do the rules make the nucleus space's poles (|w| near 1, the axis) costlier than its equator (w near 0)? Measured, not set:
every S3 point lit + (Z = 120), no electron; per vertex, on its own S3 ways: how fast its net + goes (the loss rate, the
'cost' of the imaginary-time picture), the vacuum's lit share there and its fold rate (unlit twin). Regressed on w^2."""
import json, os, glob, numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived')
def fit(w2, y):
    m = np.isfinite(y); A = np.vstack([np.ones(m.sum()), w2[m]]).T; c, *_ = np.linalg.lstsq(A, y[m], rcond=None)
    return c[1], np.corrcoef(w2[m], y[m])[0, 1]
if __name__ == '__main__':
    out = {}
    for f in sorted(glob.glob(os.path.join(D, 'dyn_b[34]_S3*.json'))):
        d = json.load(open(f)); tag = os.path.basename(f)[4:-5]; w = np.array(d['w']); w2 = w ** 2; pv = d['perv']
        net = lambda t: np.array([x[0] for x in pv[str(t)]]); lit = lambda t: np.array([x[1] for x in pv[str(t)]]); fold = lambda t: np.array([x[2] for x in pv[str(t)]])
        latt = np.array([x[3] for x in pv['10']])
        a, b = net(10), net(30)
        rate = np.where((a > 1e-6) & (b > 1e-6), np.log(a / np.maximum(b, 1e-12)) / 20, np.nan)
        held = net(30)
        litm = np.mean([lit(t) for t in range(20, 41)], axis=0); foldm = np.mean([fold(t) for t in range(20, 41)], axis=0)
        r = dict(loss=fit(w2, rate), held=fit(w2, held), vac_lit=fit(w2, litm), vac_folds=fit(w2, foldm), lattice_ways=fit(w2, latt.astype(float)),
                 poles_vs_equator=dict(lattice_ways=[float(latt[w2 > .8].mean()), float(latt[w2 < .1].mean())], held30=[float(held[w2 > .8].mean()), float(held[w2 < .1].mean())],
                                       loss=[float(np.nanmean(rate[w2 > .8])), float(np.nanmean(rate[w2 < .1]))]))
        out[tag] = r
        print(f"{tag:22s} slope on w^2 (corr): loss {r['loss'][0]:+.4f} ({r['loss'][1]:+.2f}) | held t30 {r['held'][0]:+.3f} ({r['held'][1]:+.2f}) | vacuum lit {r['vac_lit'][0]:+.4f} ({r['vac_lit'][1]:+.2f}) | vacuum folds {r['vac_folds'][0]:+.4f} ({r['vac_folds'][1]:+.2f}) | lattice ways poles/equator {r['poles_vs_equator']['lattice_ways']}")
    json.dump(out, open(os.path.join(D, 'poles.json'), 'w'), indent=0)

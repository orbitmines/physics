"""The twin space's order with the pole cost MEASURED: each 600-cell vertex's loss rate from a run of the rules (js/atom.mjs,
every point lit one way in four, no electron), averaged over the vertices at the same |w| (the icosahedral shells), put on
the diagonal of both sheets at a scale s, and the order read off as in twin.py."""
import json, os, sys, numpy as np
from twin import twin, X, order as _o
import twin as T
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived')
def profile(tag, reading='rate'):
    """rate: the loss rate from t 10 to t 30 (high = costly). held: -log of the share still held at t 40 against what was lit,
    the reading of the late shape as the ground state of -A + V (it is high where V is low, so V ~ -log of it)."""
    d = json.load(open(os.path.join(D, f'dyn_{tag}.json'))); w = np.abs(np.array(d['w'])); pv = d['perv']
    first = min(t for t in map(int, pv) if max(x[0] for x in pv[str(t)]) > 1e-9)
    v0 = np.array([x[0] for x in pv[str(first)]]); a = np.array([x[0] for x in pv['10']]); b = np.array([x[0] for x in pv['30']]); c = np.array([x[0] for x in pv['40']])
    if reading == 'rate': k = np.where((a > 1e-6) & (b > 1e-6), np.log(a / np.maximum(b, 1e-12)) / 20, np.nan)
    else: k = np.where((c > 1e-9) & (v0 > 1e-9), -np.log(np.maximum(c, 1e-12) / np.maximum(v0, 1e-12)), np.nan)
    shells = np.round(w, 4); prof = np.zeros_like(k)
    for s in np.unique(shells): m = shells == s; prof[m] = np.nanmean(k[m])
    return w, prof
def order_with(diag, eps=1e-4):
    T.w2 = None
    H = -twin(1.) + np.diag(np.concatenate([diag, diag])); e = np.linalg.eigvalsh(H); g = []
    for x in e:
        if g and x - g[-1][1] < eps: g[-1][1] = x; g[-1][2] += 1
        else: g.append([x, x, 1])
    out = []; k = 0; sheet = 0; seen = 0; carry = 0
    for lo, hi, m in g:
        m += carry; carry = 0
        if m % 2 == 0: carry = m; continue
        l = (m - 1) // 2
        if l > k or k > 3: break
        out.append(f'{2 * k + 1 + sheet - l}{"spdf"[l]}'); seen += m
        if seen == (k + 1) ** 2: seen = 0; k, sheet = (k, 1) if sheet == 0 else (k + 1, 0)
    return out
if __name__ == '__main__':
    MAD = '1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p'.split()
    res = {}
    for tag, reading in [(t, r) for t in sys.argv[1:] for r in ('rate', 'held')]:
        w, prof = profile(tag, reading); p = prof - np.nanmean(prof); span = np.nanmax(p) - np.nanmin(p)
        poles, eq = np.nanmean(prof[w > .9]), np.nanmean(prof[w < .1])
        row = dict(poles=float(poles), equator=float(eq), by_shell=sorted({(round(float(a), 3), round(float(b), 4)) for a, b in zip(w, prof)}))
        for scale in (.1, .3, .9):
            o = order_with(scale * p / span); same = next((i for i, (a, b) in enumerate(zip(o, MAD)) if a != b), min(len(o), len(MAD)))
            row[f'scale{scale}'] = dict(order=o, same_as_madelung=same)
        res[f'{tag}:{reading}'] = row
        print(f"{tag} {reading}: cost at the poles {poles:.4f}, equator {eq:.4f}; order agrees with Madelung for " + ', '.join(f"{row[f'scale{s}']['same_as_madelung']}" for s in (.1, .3, .9)) + " subshells (scale .1 .3 .9); " + ' '.join(row['scale0.3']['order'][:12]))
    json.dump(res, open(os.path.join(D, 'poles_order.json'), 'w'), indent=0)

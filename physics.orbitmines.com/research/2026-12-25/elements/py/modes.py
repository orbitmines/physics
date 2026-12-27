"""The nucleus space's level order read from the dynamics alone (why.md §12). Data: derived/modes/m_<glue><gs>_<land>_<ls>.json
(js/modes.mjs: the twin 600-cell glued in one of five ways, every point lit + by a coin, no electron, no point named).
Readings, all per gluing and landing, pooled over the 16 coin starts:
  families  the polarity on the two sheets, split into the 600-cell's own harmonic families (degree k = 0..4, the eigenspaces of
            its graph) and the twin parity (sheets alike +, opposite -). Each family's decay rate (slope of log of its share,
            t 8-38) and what it holds at t 40 against t 5. Families need no point.
  local     a fit of every tick's step by v' = a v + b A v + g T v - V o v (A the 600-cell ways, T the twin ways, V one number
            per point): the dynamics' own cost per point, in units of b. No point named; V is whatever the fit returns.
  held      V_held = -log(what a point holds at t 40 / what it had at t 5), pooled.
  For V (local and held): its degree-2 part, as the quadratic form x^T Q x (Q symmetric, traceless) over the points. An axial Q
  (one eigenvalue apart from three alike) is a pole/equator split about an axis the data picks; its sign decides. Then the order
  of -A_twin + diag(V) is read with l about that axis (as twin.py), and compared with Madelung."""
import json, os, glob, sys, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'derived')
S = json.load(open(os.path.join(D, 's3.json'))); X = np.array(S['X']); n = len(X)
A = np.zeros((n, n))
for a, b in S['E']: A[a, b] = A[b, a] = 1
ev, U = np.linalg.eigh(A); ev = ev[::-1]; U = U[:, ::-1]
fam = []; i = 0
for k in range(5):
    m = (k + 1) ** 2; fam.append(U[:, i:i + m]); assert abs(ev[i] - ev[i + m - 1]) < 1e-6, (k, ev[i:i + m]); i += m
MAD = '1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p'.split()
def load(pat):
    runs = []
    for f in sorted(glob.glob(os.path.join(D, 'modes', pat))):
        d = json.load(open(f)); runs.append(np.array([d['perv'][str(t)] for t in range(1, 41)]))
    return runs
def families(runs):
    out = {}
    for k in range(5):
        for par in (+1, -1):
            E = []
            for v in runs:
                s = (v[:, :n] + par * v[:, n:]) / np.sqrt(2); c = s @ fam[k]; E.append((c ** 2).sum(1))
            E = np.mean(E, 0); t = np.arange(8, 39)
            rate = -np.polyfit(t, np.log(np.maximum(E[t - 1], 1e-30)), 1)[0]
            out[f'{k}{"+" if par > 0 else "-"}'] = dict(rate=float(rate), held=float(E[39] / max(E[4], 1e-30)), share5=float(E[4]))
    return out
def local(runs):
    T = np.block([[np.zeros((n, n)), np.eye(n)], [np.eye(n), np.zeros((n, n))]]); A2 = np.block([[A, 0 * A], [0 * A, A]])
    rows, ys = [], []
    # unknowns: a, b, g, V_1..V_2n ; equation per point per tick: v'_i = a v_i + b (A v)_i + g (T v)_i - V_i v_i
    for v in runs:
        for t in range(7, 39):
            x, y = v[t], v[t + 1]; Av, Tv = A2 @ x, T @ x
            M = np.zeros((2 * n, 3 + 2 * n)); M[:, 0] = x; M[:, 1] = Av; M[:, 2] = Tv; M[np.arange(2 * n), 3 + np.arange(2 * n)] = -x
            rows.append(M); ys.append(y)
    M = np.vstack(rows); y = np.concatenate(ys)
    # V is fixed up to a constant against a: pin mean V = 0
    M = np.vstack([M, np.concatenate([[0, 0, 0], np.ones(2 * n)]) * 1e3]); y = np.concatenate([y, [0]])
    c, *_ = np.linalg.lstsq(M, y, rcond=None); r2 = 1 - ((M @ c - y)[:-1] ** 2).sum() / ((y[:-1] - y[:-1].mean()) ** 2).sum()
    a, b, g, V = c[0], c[1], c[2], c[3:]
    return dict(a=float(a), b=float(b), g=float(g), r2=float(r2)), V / b if abs(b) > 1e-9 else V
def held(runs):
    v5 = np.mean([np.abs(v[4]) for v in runs], 0); v40 = np.mean([v[39] for v in runs], 0)
    return -np.log(np.maximum(v40, 1e-9) / np.maximum(v5, 1e-9))
def quad(V):
    """V on the 2n points (both sheets) -> sheet mean -> fit c + x^T Q x (Q symmetric traceless): Q's eigen, its axiality, R^2"""
    v = (V[:n] + V[n:]) / 2; iu = [(i, j) for i in range(4) for j in range(i, 4)]
    B = np.array([[X[p, i] * X[p, j] * (1 if i == j else 2) for i, j in iu] for p in range(n)]); B = np.hstack([np.ones((n, 1)), B])
    c, *_ = np.linalg.lstsq(B, v, rcond=None); r2 = 1 - ((B @ c - v) ** 2).sum() / max(((v - v.mean()) ** 2).sum(), 1e-30)
    Q = np.zeros((4, 4))
    for (i, j), x in zip(iu, c[1:]): Q[i, j] = Q[j, i] = x
    Q -= np.trace(Q) / 4 * np.eye(4); q, W = np.linalg.eigh(Q)
    # the axis: the eigenvalue farthest from the other three's mean
    best = max(range(4), key=lambda k: abs(q[k] - np.mean(np.delete(q, k))))
    others = np.delete(q, best); axial = abs(q[best] - others.mean()) / max(np.ptp(others), 1e-30)
    return dict(q=q.tolist(), axis=W[:, best].tolist(), sign=float(np.sign(q[best] - others.mean())), axiality=float(axial), r2=float(r2),
                split=float(q[best] - others.mean()), spread=float(v.std()))
def order_about(axis, sign):
    """twin.py's order with the pole/equator split about the data's axis, sign as measured (size immaterial, §2.3)"""
    import twin as T
    u = np.array(axis); w2 = (X @ u) ** 2; T.w2 = np.concatenate([w2, w2])
    names, why = T.order(delta=.3 * sign); return [f'{a}{"spdf"[b]}' for a, b in names]
def same(o): return next((i for i, (a, b) in enumerate(zip(o, MAD)) if a != b), min(len(o), len(MAD)))
if __name__ == '__main__':
    res = {}
    tags = sorted({os.path.basename(f).rsplit('_', 1)[0] for f in glob.glob(os.path.join(D, 'modes', 'm_*.json'))})
    for tag in tags:
        runs = load(tag + '_*.json'); r = dict(runs=len(runs)); r['families'] = families(runs)
        fo = sorted(r['families'], key=lambda k: r['families'][k]['rate']); r['family_order_by_rate'] = fo
        r['family_order_by_held'] = sorted(r['families'], key=lambda k: -r['families'][k]['held'])
        fit, Vl = local(runs); r['local_fit'] = fit
        for name, V in (('local', Vl), ('held', held(runs))):
            qd = quad(V); o = order_about(qd['axis'], qd['sign']); qd['order'] = o; qd['same_as_madelung'] = same(o)
            qd['axis_w'] = abs(qd['axis'][3]); r[name] = qd
        res[tag] = r
        print(f"{tag} ({len(runs)} runs) fit R2 {fit['r2']:.3f} b {fit['b']:.3f} g {fit['g']:.3f}")
        print('   families by decay (slowest first):', ' '.join(fo))
        print('   families by held (most first):    ', ' '.join(r['family_order_by_held']))
        for name in ('local', 'held'):
            q = r[name]; print(f"   V {name:5s}: quadratic R2 {q['r2']:.2f}, axial {q['axiality']:.1f}, sign {q['sign']:+.0f} (split {q['split']:+.3f}, V spread {q['spread']:.3f}), axis |w| {q['axis_w']:.2f} -> Madelung for {q['same_as_madelung']} subshells")
    json.dump(res, open(os.path.join(D, 'modes.json'), 'w'), indent=0)

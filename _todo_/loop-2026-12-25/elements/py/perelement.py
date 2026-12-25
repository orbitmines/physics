"""Spaces per element, at the counting level (spectra), against NIST:
  lens   the 600-cell divided by a cyclic subgroup of itself (left multiplication): L(p,1), p = 2, 3, 4, 5, 6, 10
  cap    the twin 600-cell with element Z's nucleus written into it: the Z cap points (from the pole) get eps extra,
         filled by Z; each state named by the subshell of the plain twin space it overlaps most."""
import json, os, numpy as np
from polytopes import poly, graph, spectrum
from twin import twin, w2, order
from data import neutral_configs
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived')
X = poly('600-cell'); A = graph(X); n = len(X)
def qmul(a, b):
    w1, x1, y1, z1 = a; w2_, x2, y2, z2 = b
    return np.array([w1*w2_ - x1*x2 - y1*y2 - z1*z2, w1*x2 + x1*w2_ + y1*z2 - z1*y2, w1*y2 - x1*z2 + y1*w2_ + z1*x2, w1*z2 + x1*y2 - y1*x2 + z1*w2_])
def index_of(q): return int(np.argmin(np.linalg.norm(X - q, axis=1)))
def lens():
    # closure check, then a generator of each cyclic order
    assert all(np.min(np.linalg.norm(X - qmul(X[i], X[j]), axis=1)) < 1e-6 for i in range(0, n, 7) for j in range(0, n, 11))
    def order_of(q):
        e = np.array([1., 0, 0, 0]); p = q.copy(); k = 1
        while np.linalg.norm(p - e) > 1e-6: p = qmul(q, p); k += 1
        return k
    gens = {}
    for i in range(n):
        k = order_of(X[i]); gens.setdefault(k, i)
    out = {}
    for p in sorted(k for k in gens if k > 1):
        g = X[gens[p]]; perm = np.array([index_of(qmul(g, X[i])) for i in range(n)])
        orbit = -np.ones(n, int); m = 0
        for i in range(n):
            if orbit[i] < 0:
                j = i
                while orbit[j] < 0: orbit[j] = m; j = perm[j]
                m += 1
        B = np.zeros((m, m))
        for i in range(n):
            for j in np.nonzero(A[i])[0]: B[orbit[i], orbit[j]] += 1. / p
        B = B * p / np.bincount(orbit)[:, None] / 1.  # quotient: each orbit has p points
        sp = spectrum((B + B.T) / 2); out[p] = dict(points=m, mult=[k for _, k in sp][:10])
        print(f'L({p},1): {m} points, level multiplicities {out[p]["mult"]}')
    return out
def cap_model(eps_list=(-3, -1, -.3, 0, .3, 1, 3)):
    cf = neutral_configs(); H0 = -twin(1.) + np.diag(.3 * w2); e0, v0 = np.linalg.eigh(H0)
    names, why = order(); labs = [f'{a}{"spdf"[b]}' for a, b in names]
    # the plain space's subshells as eigenspaces, in order
    groups = []; carry = []
    i = 0
    for lab in labs:
        l = 'spdf'.index(lab[1]); m = 2 * l + 1; groups.append((lab, v0[:, i:i + m])); i += m
    capv = sorted(range(n), key=lambda v: -X[v][3])
    res = {}
    for eps in eps_list:
        right = []
        for Z in sorted(cf):
            d = .3 * w2.copy(); d[capv[:min(Z, n)]] += eps
            e, v = np.linalg.eigh(-twin(1.) + np.diag(d)); occ = {}; left = Z
            for k in range(len(e)):
                if left <= 0: break
                proj = [np.linalg.norm(g.T @ v[:, k]) for _, g in groups]; lab = groups[int(np.argmax(proj))][0]
                take = min(2, left); occ[lab] = occ.get(lab, 0) + take; left -= take
            if occ == cf[Z][1]: right.append(Z)
        res[eps] = right; print(f'cap eps {eps:+}: {len(right)} of {len(cf)} right; exceptions among them: {[z for z in right if z in (24,29,41,42,44,45,46,47,57,58,64,78,79,89,90,91,92,93,96,103)]}')
    return res
if __name__ == '__main__':
    out = dict(lens=lens(), cap={str(k): v for k, v in cap_model().items()})
    json.dump(out, open(os.path.join(D, 'perelement.json'), 'w'), indent=0)

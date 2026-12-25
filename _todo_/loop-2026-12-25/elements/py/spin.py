"""Spin, permuted at the counting level. A source of "two per state" must double every multiplet of the twin space exactly,
and must not be the twin sheets (they are the n + l doubling).
  ways     the two directions of every way: the rays' own space (directed edges), with the non-backtracking step
           (Hashimoto). Ihara-Bass: each eigenvalue a of the space gives two, mu^2 - a mu + q = 0 (q = ways - 1).
  spinor   the 600-cell is the group 2I in SU(2): a state with two components, carried along each link by that link's own
           SU(2) element (the left framing of S3)."""
import json, os, numpy as np
from polytopes import poly, graph
from twin import twin
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived')
X = poly('600-cell'); A = graph(X); n = len(X)
def groups(vals, tol=1e-5):
    vals = sorted(vals, key=lambda z: (-round(z.real, 6), round(z.imag, 6))); g = []
    for z in vals:
        if g and abs(g[-1][0] - z) < tol: g[-1][1] += 1
        else: g.append([z, 1])
    return g
def ways():
    T = twin(1.); N = len(T); E = [(i, j) for i in range(N) for j in range(N) if T[i, j]]; idx = {e: k for k, e in enumerate(E)}
    B = np.zeros((len(E), len(E)))
    for (i, j), k in idx.items():
        for m in np.nonzero(T[j])[0]:
            if m != i: B[k, idx[(j, m)]] = 1
    q = T[0].sum() - 1   # the pairs follow from Ihara-Bass, no need to diagonalise B
    a = np.sort(np.linalg.eigvalsh(T))[::-1]
    pairs = []
    for lev in [13, 11, 10.708, 8.708, 7.472, 5.472, 4, 2]:
        r = np.roots([1, -lev, q]); pairs.append((lev, [complex(round(z.real, 3), round(z.imag, 3)) for z in r], [round(abs(z), 3) for z in r]))
    return dict(directed=len(E), q=q, two_sqrt_q=2 * q ** .5, pairs=[(l, [str(z) for z in r], m) for l, r, m in pairs])
def spinor():
    # quaternion (w, x, y, z) -> SU(2) matrix [[w + iz, y + ix], [-y + ix, w - iz]]
    U = lambda q: np.array([[q[0] + 1j * q[3], q[2] + 1j * q[1]], [-q[2] + 1j * q[1], q[0] - 1j * q[3]]])
    def qinv(q): return np.array([q[0], -q[1], -q[2], -q[3]])
    def qmul(a, b):
        w1, x1, y1, z1 = a; w2, x2, y2, z2 = b
        return np.array([w1*w2 - x1*x2 - y1*y2 - z1*z2, w1*x2 + x1*w2 + y1*z2 - z1*y2, w1*y2 - x1*z2 + y1*w2 + z1*x2, w1*z2 + x1*y2 - y1*x2 + z1*w2])
    S = np.zeros((2 * n, 2 * n), complex)
    for a in range(n):
        for b in np.nonzero(A[a])[0]:
            S[2 * a:2 * a + 2, 2 * b:2 * b + 2] = U(qmul(qinv(X[a]), X[b]))
    S = (S + S.conj().T) / 2
    e = np.sort(np.linalg.eigvalsh(S))[::-1]
    g = groups(e)
    return [(round(float(z.real), 4), m) for z, m in g[:10]]
if __name__ == '__main__':
    w = ways(); print('ways: q =', w['q'], '2 sqrt q =', round(w['two_sqrt_q'], 3))
    for l, r, m in w['pairs']: print(f'   level {l}: the two directions give {r}, sizes {m}')
    s = spinor(); print('spinor (link-carried SU(2)): levels and multiplicities', s)
    json.dump(dict(ways=w, spinor=s), open(os.path.join(D, 'spin.json'), 'w'), indent=0)

"""The doubled 3-sphere: two 600-cells, each point joined to its twin by one way. Its spectrum's multiplicities, and how a
small difference between the poles (w = +-1) and the equator (w = 0) splits each level by l."""
import json, os, numpy as np
from polytopes import poly, graph, spectrum
X = poly('600-cell'); A = graph(X); n = len(X)
def twin(t=1.):
    I = np.eye(n); return np.block([[A, t * I], [t * I, A]])
for t in [1.]:
    sp = spectrum(twin(t)); print(f'twin link {t}: multiplicities from the top', [m for _, m in sp][:14])
    print('   values', [round(a, 3) for a, _ in sp][:14])
# split by the poles: H = -A_twin + delta * w^2 on every point (both sheets); small delta
w2 = np.concatenate([X[:, 3] ** 2] * 2)
for delta in [+.3, -.3]:
    H = -twin(1.) + np.diag(delta * w2); e, v = np.linalg.eigh(H)
    groups = []; 
    for x in e:
        if groups and abs(groups[-1][0] - x) < 1e-6: groups[-1][1] += 1
        else: groups.append([x, 1])
    # each group's l: its weight on the equator vs poles, and the size of its SO(3)-like multiplet
    print(f'delta {delta:+}: lowest groups (energy, multiplicity)', [(round(a, 3), m) for a, m in groups[:16]])

# the whole order: merge what the icosahedral group leaves split (l = 3 as 4 + 3), read l off the multiplet's size,
# k and the sheet off the level it sits in, and name it (n, l) with N = 2k + 1 + sheet, n = N - l
def order(delta=.3, eps=1e-4):
    H = -twin(1.) + np.diag(delta * w2); e = np.linalg.eigvalsh(H); g = []
    for x in e:
        if g and x - g[-1][1] < eps: g[-1][1] = x; g[-1][2] += 1
        else: g.append([x, x, 1])
    out = []; k = 0; sheet = 0; seen = 0; carry = 0
    for lo, hi, m in g:
        # the icosahedral group splits l = 3 into 4 + 3: an even multiplet waits for its partner
        m += carry; carry = 0
        if m % 2 == 0: carry = m; continue
        l = (m - 1) // 2
        if l > k: return out, f'stopped at a multiplet of {m}'
        if k > 3: return out, 'k = 4: past 7p (Z 120)'
        out.append((2 * k + 1 + sheet - l, l)); seen += m
        if seen == (k + 1) ** 2: seen = 0; k, sheet = (k, 1) if sheet == 0 else (k + 1, 0)
    return out, 'ok'
if __name__ == '__main__':
    from targets import MADELUNG
    o, why = order()
    print('twin order:', ' '.join(f'{n}{"spdf"[l]}' for n, l in o[:19]), '|', why)
    print('Madelung  :', ' '.join(f'{n}{"spdf"[l]}' for n, l in MADELUNG[:19]))
    print('identical for the first', next((i for i, (a, b) in enumerate(zip(o, MADELUNG)) if a != b), min(len(o), len(MADELUNG))), 'subshells')
    o2, _ = order(delta=-.3); print('poles lowered instead:', ' '.join(f'{n}{"spdf"[l]}' for n, l in o2[:12]))

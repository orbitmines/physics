# wholeness of nucleus links along great circles: same-tick and one-tick-lagged correlation at circle distance d
import json, sys, numpy as np
rs = json.load(open(sys.argv[1])); r0 = rs[0]; nl = len(r0['links']); nx = r0['lnext']
def walk(i, side, d):  # d steps along the circle from link i, leaving by end `side`
    cur, s = i, side
    for _ in range(d):
        nb = nx[cur][s]
        if nb is None: return None
        j, js = nb; cur, s = j, 1 - js   # entered link j at end js, leave by its other end
    return cur
pairs = {d: [(i, walk(i, s, d)) for i in range(nl) for s in (0, 1)] for d in range(0, 7)}
for d in pairs: pairs[d] = [(i, j) for i, j in pairs[d] if j is not None]
circ = [len({i for i in [walk(0, 0, d) for d in range(12)]})]
print('links', nl, 'distinct links along one circle walk', circ)
W = lambda t: np.array([[1.0 if a > 6 and b > 6 else 0.0 for a, b in r['pairlog2'][str(t)]] for r in rs])
for t in [30, 34, 38, 44, 50, 56]:
    A, B = W(t), W(t + 1); m, mB = A.mean(0), B.mean(0)
    same = {d: sum((A[:, i] * A[:, j]).mean() for i, j in pairs[d]) / max(1e-9, sum(m[i] * m[j] for i, j in pairs[d])) for d in range(1, 7)}
    lag = {d: sum((A[:, j] * B[:, i]).mean() for i, j in pairs[d]) / max(1e-9, sum(m[j] * mB[i] for i, j in pairs[d])) for d in range(0, 7)}
    print(t, 'whole', round(A.sum(1).mean(), 1), '| same-tick K_d', ' '.join(f'{d}:{v:.2f}' for d, v in same.items()), '| lag-1 K_d', ' '.join(f'{d}:{v:.2f}' for d, v in lag.items()))

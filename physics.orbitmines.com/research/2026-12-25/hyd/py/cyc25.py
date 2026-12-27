# the even sub-cycles of each great circle (links at even circle distance): is "every link whole" a closed variable?
import json, sys, numpy as np
rs = json.load(open(sys.argv[1])); r0 = rs[0]; nl = len(r0['links']); nx = r0['lnext']
def walk(i, side, d):
    cur, s = i, side
    for _ in range(d):
        j, js = nx[cur][s]; cur, s = j, 1 - js
    return cur
seen, cyc = set(), []
for i in range(nl):
    if i in seen: continue
    c = [i]; cur, sd = i, 0
    while True:
        for _ in range(2):
            j, js = nx[cur][sd]; cur, sd = j, 1 - js
        if cur == i or len(c) > 60: break
        c.append(cur)
    cyc.append(c); seen.update(c)
print('even sub-cycles', len(cyc), 'of lengths', sorted({len(c) for c in cyc}), 'covering', len(seen), 'links')
W = lambda t: np.array([[1 if a > 6 and b > 6 else 0 for a, b in r['pairlog2'][str(t)]] for r in rs])
ts = sorted(map(int, r0['pairlog2'].keys()))
for t in ts[::int(sys.argv[2]) if len(sys.argv) > 2 else 4]:
    if t + 1 not in ts: continue
    A, B = W(t), W(t + 1)
    cA = np.array([[A[s, c].all() for c in cyc] for s in range(len(rs))]); cB = np.array([[B[s, c].all() for c in cyc] for s in range(len(rs))])
    stay = (cA & cB).sum() / max(1, cA.sum()); born = (~cA & cB).sum() / max(1, (~cA).sum())
    inwhole = sum(A[s, c].sum() for s in range(len(rs)) for k, c in enumerate(cyc) if cA[s, k]) / A.sum()
    print(t, f'whole cycles {cA.sum(1).mean():5.1f} of {len(cyc)} | whole links {A.sum(1).mean():6.1f}, of them in whole cycles {inwhole:.2f} | P(stays whole) {stay:.3f}  P(becomes whole) {born:.4f}')

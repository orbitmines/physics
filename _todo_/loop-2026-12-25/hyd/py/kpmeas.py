# measured pair correlation across nucleus links, by the charge class of + rays on the two ends, from rsnap pairlog2
import json, sys, numpy as np
src, outK, outP = sys.argv[1:4]
rs = json.load(open(src)); K = {}; PH = {}
cls = lambda c: -1 if c <= 6 else ((c - 1) % 6) // 2      # 0 m, 1 z, 2 p ; -1 dark or -
for t in sorted(map(int, rs[0]['pairlog2'].keys())):
    P = np.array([r['pairlog2'][str(t)] for r in rs]); C = np.vectorize(cls)(P)
    k, ph = {}, {}
    for a in range(3):
        for b in range(a, 3):
            obs = ind = den = 0.0
            for (x, y) in ([(a, b)] if a == b else [(a, b), (b, a)]):
                px, py = (C[:, :, 0] == x).mean(0), (C[:, :, 1] == y).mean(0)
                obs += ((C[:, :, 0] == x) & (C[:, :, 1] == y)).mean(0).sum(); ind += (px * py).sum(); den += np.sqrt(px * (1 - px) * py * (1 - py)).sum()
            nm = 'mzp'[a] + 'mzp'[b]
            k[nm] = float(obs / ind) if ind > .5 else 1.0
            ph[nm] = float((obs - ind) / den) if ind > .5 and den > 0 else 0.0
    K[t] = k; PH[t] = ph
json.dump(K, open(outK, 'w')); json.dump(PH, open(outP, 'w'))
for t in sorted(PH):
    if t % 4 == 0: print(t, {n: round(v, 2) for n, v in PH[t].items() if v}, {n: round(v, 2) for n, v in K[t].items() if v != 1})

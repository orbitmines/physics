# a light train (train3: S 4, 6 packets, x wrapped over 160) on the field: the total x-heading kept, its centroid and spread, and how
# much lies beyond 15 planes, at t 30, 80, 199; D from the spread's growth t 60-199
import json, sys, numpy as np
for f in sys.argv[1:]:
    d = json.load(open(f)); X, T = d['X'], d['T']; H = np.array(d['head']).reshape(T, X); x = np.arange(X) - 2; x = np.where(x > X / 2, x - X, x); rows = []
    def m(t): h = H[t]; tot = h.sum(); c = (h * x).sum() / tot; return tot, c, np.sqrt((h * (x - c) ** 2).sum() / tot), h[x > 15].sum()
    for t in [30, 80, 199]: tot, c, s, b = m(t); rows.append(f't{t}: H {tot:.2f} c {c:.2f} σ {s:.2f} >15 {b:.1f}')
    tt = np.arange(60, 200); D = np.polyfit(tt, [m(t)[2] ** 2 for t in tt], 1)[0] / 2
    print(f, f'D {D:.3f} |', ' ; '.join(rows))

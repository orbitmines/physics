# a single plane pulse on the field: total x-heading, its centroid and spread along x, and what is still on the +x way, per tick
import json, sys, numpy as np
for f in sys.argv[1:]:
    d = json.load(open(f)); H = np.array(d['head']); Wy = np.array(d['way']); x = np.arange(d['X']) - 2; rows = []
    for t in [1, 5, 10, 20, 40, 59]:
        h = H[t]; tot = h.sum(); c = (h * x).sum() / tot; s = np.sqrt((h * (x - c) ** 2).sum() / tot)
        rows.append(f't{t}: H {tot:.3f} c {c:.2f} σ {s:.2f} way {Wy[t].sum():.3f}')
    late = [(t, np.sqrt((H[t] * (x - (H[t] * x).sum() / H[t].sum()) ** 2).sum() / H[t].sum())) for t in range(20, 60)]
    tt = np.array([a for a, _ in late]); ss = np.array([b for _, b in late]) ** 2; D = np.polyfit(tt, ss, 1)[0] / 2
    print(d['TREAD'], f'D_x {D:.3f} |', ' ; '.join(rows))

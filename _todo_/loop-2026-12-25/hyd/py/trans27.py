# per tick, on the rays: sub-cycles that break (whole -> not) and that form (not -> whole), seed mean; and lit ways of the broken ones
import json, sys, numpy as np
d = '/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
rs = json.load(open(d + sys.argv[1])); r0 = rs[0]; nl = len(r0['links']); nx = r0['lnext']
seen, cyc = set(), []
for i in range(nl):
    if i in seen: continue
    c = [i]; cur, sd = i, 0
    while True:
        for _ in range(2): j, js = nx[cur][sd]; cur, sd = j, 1 - js
        if cur == i: break
        c.append(cur)
    cyc.append(c); seen.update(c)
T = sorted(int(t) for t in r0['pairlog2'])
br = {}; fo = {}; holes = {}
for r in rs:
    prev = None
    for t in T:
        st = r['pairlog2'][str(t)]; lit = np.array([[a > 6, b > 6] for a, b in st])
        wh = np.array([lit[c].all() for c in cyc])
        if prev is not None:
            br[t] = br.get(t, 0) + (prev & ~wh).sum() / len(rs); fo[t] = fo.get(t, 0) + (~prev & wh).sum() / len(rs)
            holes[t] = holes.get(t, 0) + np.mean([10 - lit[c].sum() for k, c in enumerate(cyc) if not wh[k]] or [0]) / len(rs)
        prev = wh
ranges = [(21, 23), (24, 30), (31, 59), (60, 70), (71, 99), (100, 110), (111, 120)]
for a, b in ranges:
    ks = [t for t in T if a <= t <= b and t in br]
    if ks: print(f't{a}-{b}: breaks {sum(br[t] for t in ks):6.2f} forms {sum(fo[t] for t in ks):6.2f}  dark ways of a broken one {np.mean([holes[t] for t in ks]):.2f}')

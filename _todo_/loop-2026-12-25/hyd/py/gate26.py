# gate for the sub-cycle closure: whole sub-cycles and closed-way + on the nucleus, rays (seed mean) against field runs
import json, sys, os, numpy as np
d = '/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
ts = [int(x) for x in os.environ.get('TS', '24,28,30,32,36,40,42,45,50,55,60').split(',')]
def rays(f):
    rs = json.load(open(d + f)); r0 = rs[0]; nl = len(r0['links']); nx = r0['lnext']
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
    out = {}
    for t in ts:
        jw = np.mean([next(x['jw'] for x in r['rows'] if x['t'] == t) for r in rs])
        if str(t) in r0['pairlog2']:
            W = np.array([[1 if a > 6 and b > 6 else 0 for a, b in r['pairlog2'][str(t)]] for r in rs])
            wc = np.mean([sum(W[s, c].all() for c in cyc) for s in range(len(rs))])
        else: wc = float('nan')
        out[t] = (wc, jw)
    return out, len(rs), len(cyc)
def field(f):
    x = json.load(open(d + f)); return {t: (x['rows'][str(t)].get('cyc', float('nan')), x['rows'][str(t)]['J'][0]) for t in ts if str(t) in x['rows']}
for a in sys.argv[1:]:
    name, f = a.split('=')
    if name.startswith('rays'): v, n, nc = rays(f); name += f' ({n} seeds, {nc} sub-cycles)'
    else: v = field(f)
    print(f'{name:<34}' + ' '.join(f'{t}:{v[t][0]:5.1f}/{v[t][1]:6.1f}' for t in ts if t in v))

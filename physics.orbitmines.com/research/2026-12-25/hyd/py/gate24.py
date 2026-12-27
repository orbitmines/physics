# the small gate: closed-way + on the nucleus (jw), the field's runs against the rays' seed mean, per tick
import json, sys, numpy as np
d = '/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
def rays(f):
    rs = json.load(open(d + f)); T = max(r['t'] for r in rs[0]['rows'])
    return {t: np.mean([next(x['jw'] for x in r['rows'] if x['t'] == t) for r in rs]) for t in range(1, T + 1)}, len(rs)
def field(f):
    x = json.load(open(d + f)); rows = x['rows']
    it = rows.items() if isinstance(rows, dict) else ((r['t'], r) for r in rows)
    return {int(t): r['J'][0] for t, r in it}
pairs = [a.split('=') for a in sys.argv[1:]]
R = {}
for name, f in pairs:
    if name.startswith('rays'): R[name], n = rays(f); print(name, 'seeds', n)
    else: R[name] = field(f)
ts = [int(x) for x in __import__('os').environ.get('TS', '24,28,30,32,34,36,38,40,42,45,50,55,60').split(',')]
print('t     ' + ''.join(f'{t:>7}' for t in ts))
for k, v in R.items(): print(f'{k:<10}' + ''.join(f'{v.get(t, float("nan")):7.1f}' for t in ts))

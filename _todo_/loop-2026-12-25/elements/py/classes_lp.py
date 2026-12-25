"""§27: (1) class unions on the twin (two sheets joined point to point): the Madelung ends they hit; (2) whether any WEIGHTING of the
classes (a number per class, not buildable with one way per link) orders the blocks 1 | 2,2' | 3,3' | 4,4' | rest with the pairs
apart, which is what all seven noble gases need on one sheet. Linear programme on the weights. Appends to derived/classes.json."""
import json, os, itertools, numpy as np
from scipy.optimize import linprog
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'derived')
src = open(os.path.join(H, 'classes.py')).read().split("res = []")[0]
import contextlib, io
with contextlib.redirect_stdout(io.StringIO()): exec(src)
MADs = set(MAD)
cvals = [v for v in vals if v != 1.0]
out = json.load(open(os.path.join(D, 'classes.json')))
tw = []
for mask in range(1, 2 ** len(cvals)):
    S = [cvals[k] for k in range(len(cvals)) if mask >> k & 1]
    lam = np.array([sum(ev[v][b] for v in S) for b in range(len(blocks))])
    lv = sorted([(l + 1, b) for b, l in enumerate(lam)] + [(l - 1, b) for b, l in enumerate(lam)], key=lambda x: -x[0])
    cum, c, last = [], 0, None
    for l, b in lv:
        if last is not None and abs(l - last) > 1e-6: cum.append(c)
        c += dims[b]; last = l
    cum.append(c); cum = [x for x in cum if x <= 60]
    tw.append(dict(classes=[names[v] for v in S], mad=sum(x in MADs for x in cum), wrong=sum(x not in MADs for x in cum), noble=sum(x in cum for x in NOBLE)))
tw.sort(key=lambda r: (r['wrong'], -r['mad']))
print('twin, best class unions (wrong ends, then Madelung ends hit of 20):')
for r in tw[:6]: print('  ', r)
out['twin_unions'] = tw[:40]
# LP: blocks by label
B = {}
for b, l in enumerate(lab): B.setdefault(l, []).append(b)
two, three, four = B['2s'], B['3'], [B['4'][0], B['4s'][0]]; rest = B['5'] + B['6s']; one = B['1'][0]
Mev = np.array([[ev[v][b] for v in cvals] for b in range(len(blocks))])   # block x class
feas = []
for p2, p3, p4 in itertools.product(itertools.permutations(two), itertools.permutations(three), itertools.permutations(four)):
    chain = [one, p2[0], p2[1], p3[0], p3[1], p4[0], p4[1]]
    rows = [Mev[chain[i + 1]] - Mev[chain[i]] for i in range(len(chain) - 1)] + [Mev[r] - Mev[chain[-1]] for r in rest]
    # maximise t: rows.w + t <= 0, -1 <= w <= 1
    A = np.hstack([np.array(rows), np.ones((len(rows), 1))]); res = linprog(c=[0] * len(cvals) + [-1], A_ub=A, b_ub=np.zeros(len(rows)), bounds=[(-1, 1)] * len(cvals) + [(None, 1)])
    if res.status == 0 and -res.fun > 1e-6: feas.append(dict(chain=[lab[c] for c in chain], margin=float(-res.fun), w={names[v]: round(float(x), 3) for v, x in zip(cvals, res.x)}))
print('weightings that give all seven noble gases on one sheet:', len(feas))
for f in feas[:3]: print('  ', f)
out['lp_noble7'] = feas
json.dump(out, open(os.path.join(D, 'classes.json'), 'w'), indent=0)

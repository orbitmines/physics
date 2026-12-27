"""§31 (round seven): links that count as several ways. Each class c of 2I joined with k_c parallel ways (k_c = 0, 1, 2, ...; a
whole number, one ray per way). Every such space still has 2I's nine blocks; the k's only order them. Searched: k_c in 0..KMAX for
the eight classes; kept: all seven noble gases on one sheet (1 | 2,2' | 3,3' | 4,4' | ...; no wrong end before 60). Ranked by the
number of distinct nonzero k's (the chosen numbers), then the largest k, then the degree. Also: which k's come from the space itself
(class size, circle length, ...). Writes derived/weights.json."""
import json, os, itertools, numpy as np, contextlib, io
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'derived')
with contextlib.redirect_stdout(io.StringIO()): exec(open(os.path.join(H, 'classes.py')).read().split("res = []")[0])
cv = [v for v in vals if v != 1.0]; size = {v: len(cls[v]) for v in cv}; ordr = {v: int(names[v].split('ord')[1].split('/')[0]) for v in cv}
Mev = np.array([[ev[v][b] for v in cv] for b in range(len(blocks))])   # block x class, per single way
KMAX = 5; good = []
for ks in itertools.product(range(KMAX + 1), repeat=len(cv)):
    k = np.array(ks)
    if not k.any(): continue
    lam = Mev @ k; lv, cum = read_order(list(lam))
    if all(c in cum for c in NOBLE) and not any(c not in MAD and c < 60 for c in cum):
        nz = sorted(set(int(x) for x in k if x)); deg = int(sum(k[i] * size[v] for i, v in enumerate(cv)))
        good.append(dict(k={names[v]: int(k[i]) for i, v in enumerate(cv) if k[i]}, distinct=len(nz), values=nz, kmax=int(k.max()), degree=deg,
                         order=[[lab[b] for b in g] for _, g in lv]))
good.sort(key=lambda r: (r['distinct'], r['kmax'], r['degree']))
print('combinations with all seven noble gases (k up to %d):' % KMAX, len(good))
for r in good[:12]: print(f"  distinct {r['distinct']} values {r['values']} degree {r['degree']:3d}  {r['k']}  {' | '.join(','.join(g) for g in r['order'][:8])}")
# k's from the space itself: k_c = f(class) for whole-number f, over every subset of classes
forms = {'circle length (order)': lambda v: ordr[v], 'half the circle length': lambda v: max(1, ordr[v] // 2), 'size / 12 (rounded)': lambda v: max(1, round(size[v] / 12)),
         'size / gcd': lambda v: size[v] // 1 if False else {1: 1, 12: 6, 20: 10, 30: 15}[size[v]], 'steps round (10 / order... order / gcd)': lambda v: {10: 1, 6: 2, 5: 2, 4: 3, 3: 3, 2: 5}[ordr[v]],
         'distance on the 600-cell (edges)': None}
# graph distance from 1 of each class on the 600-cell
A1 = np.zeros((n, n)); s12 = [i for i in range(n) if abs(Y[i, 0] - 0.809) < 1e-3]
for x in range(n):
    for c in s12: A1[x, mul[x, c]] = 1
e0 = int(np.argmax(Y[:, 0])); dist = {e0: 0}; fr = [e0]
while fr:
    nx = []
    for x in fr:
        for y in np.where(A1[x])[0]:
            if int(y) not in dist: dist[int(y)] = dist[x] + 1; nx.append(int(y))
    fr = nx
dcl = {v: dist[cls[v][0]] for v in cv}; forms['distance on the 600-cell (edges)'] = lambda v: dcl[v]
forms['1 / distance x 60 (whole)'] = lambda v: 60 // dcl[v]; forms['(diameter + 1) - distance'] = lambda v: max(0, 6 - dcl[v])
nat = {}
for nm, f in forms.items():
    best = None
    for mask in range(1, 256):
        k = np.array([f(v) if mask >> i & 1 else 0 for i, v in enumerate(cv)])
        lv, cum = read_order(list(Mev @ k)); nb = sum(c in cum for c in NOBLE); wr = sum(c not in MAD and c < 60 for c in cum)
        if best is None or (nb, -wr) > (best[0], -best[1]): best = (nb, wr, [names[v] for i, v in enumerate(cv) if mask >> i & 1])
    nat[nm] = dict(noble=best[0], wrong=best[1], classes=best[2]); print(f'  from the space: {nm:40s} best noble {best[0]}/7 wrong {best[1]}  {best[2]}')
print('class distances on the 600-cell:', {names[v]: dcl[v] for v in cv})
json.dump(dict(kmax=KMAX, n_good=len(good), best=good[:40], natural=nat, distances={names[v]: dcl[v] for v in cv}), open(os.path.join(D, 'weights.json'), 'w'), indent=0)
# whole forms over ALL classes (no subset chosen)
allf = {}
for nm, f in [('(diameter + 1) - distance', lambda v: 6 - dcl[v]), ('diameter - distance', lambda v: 5 - dcl[v]), ('circle length', lambda v: ordr[v]), ('class size', lambda v: size[v]), ('distance', lambda v: dcl[v])]:
    k = np.array([f(v) for v in cv]); lv, cum = read_order(list(Mev @ k)); nb = sum(c in cum for c in NOBLE); wr = sum(c not in MAD and c < 60 for c in cum)
    allf[nm] = dict(k=k.tolist(), noble=nb, wrong=wr, order=[[lab[b] for b in g] for _, g in lv]); print(f'  all classes, k = {nm:28s} {k.tolist()} noble {nb}/7 wrong {wr}  ' + ' | '.join(','.join(lab[b] for b in g) for _, g in lv))
J = json.load(open(os.path.join(D, 'weights.json'))); J['all_classes_forms'] = allf; json.dump(J, open(os.path.join(D, 'weights.json'), 'w'), indent=0)

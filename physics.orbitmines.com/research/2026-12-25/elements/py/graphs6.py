"""§27-28: writes the round-six nucleus graphs with their straight-on pairs (derived/<name>.json: X in s3.json's coordinates, E, and
pair[v] = [[u, u'], ...]: the way to u continues straight onto the way to u'). On 2I, the way x -> x*c continues onto x -> x*c^-1, the
same step on, along the same great circle; on a quotient H\\2I the same, coset by coset.
  cls12: the 600-cell itself (check: its pairs are the geometric ones); cls44: the classes of real part .809, .5, -.309 (§27);
  q3, q4, q8: 2I divided by a cyclic group of order 3, of order 4, and by the quaternion group (the only buildable quotients, §28)."""
import json, os, numpy as np, contextlib, io
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'derived')
with contextlib.redirect_stdout(io.StringIO()): exec(open(os.path.join(H, 'classes.py')).read().split("re = np.round")[0])
e0 = int(np.argmax(Y[:, 0])); inv = [int(np.where(mul[a] == e0)[0][0]) for a in range(n)]
def write(name, H_, gens):
    cos, reps = {}, []
    for x in range(n):
        c = frozenset(int(mul[h, x]) for h in H_)
        if c not in cos: cos[c] = len(reps); reps.append(x)
    cl = [cos[frozenset(int(mul[h, x]) for h in H_)] for x in range(n)]; m = len(reps)
    E, pair = set(), []
    for i, x in enumerate(reps):
        nb = {}
        for g in gens: j = cl[mul[x, g]]; assert j != i and j not in nb.values() or nb.get(g) == j; nb[g] = j
        assert len(set(nb.values())) == len(gens), (name, 'double link')
        pair.append([[nb[g], nb[inv[g]]] for g in gens])
        for j in nb.values(): E.add(tuple(sorted((i, j))))
    json.dump(dict(X=[X[r].tolist() for r in reps], E=[list(e) for e in sorted(E)], pair=pair), open(os.path.join(D, f'{name}.json'), 'w'))
    print(name, m, 'points, degree', len(gens), 'links', len(E))
re_ = Y[:, 0]; cls_of = lambda rs: [i for i in range(n) if any(abs(re_[i] - r) < 2e-3 for r in rs)]
def gen(gs):
    G = {e0}; fr = [e0]
    while fr:
        x = fr.pop()
        for g in gs:
            y = int(mul[x, g])
            if y not in G: G.add(y); fr.append(y)
    return G
S12 = cls_of([0.809])
write('cls12', {e0}, S12); write('cls44', {e0}, cls_of([0.809, 0.5, -0.309]))
o3 = [i for i in range(n) if abs(re_[i] + .5) < 1e-3][0]; o4 = [i for i in range(n) if abs(re_[i]) < 1e-3]
write('q3', gen([o3]), S12); write('q4', gen([o4[0]]), S12)
q8 = None
for a in o4:
    for b in o4:
        G = gen([a, b])
        if len(G) == 8: q8 = G; break
    if q8: break
write('q8', q8, S12); write('q2', gen([inv[e0] if False else [i for i in range(n) if re_[i] < -0.999][0]]), S12)
# check: cls12's group pairs equal the 600-cell's geometric straight-on pairs (chords most opposite)
G = json.load(open(os.path.join(D, 'cls12.json'))); Xs = np.array(G['X']); bad = 0
for v, pl in enumerate(G['pair']):
    for u, w in pl:
        d1, d2 = Xs[u] - Xs[v], Xs[w] - Xs[v]; others = [y for y, _ in pl if y != u]
        best = min(others, key=lambda y: np.dot(d1, Xs[y] - Xs[v])); bad += best != w
print('cls12 pairs that differ from the geometric straight-on:', bad)

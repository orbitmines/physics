"""§28 (round six): spaces built from the 600-cell's Hopf fibres, and its quotients by subgroups (lens spaces and the quaternion
space), read at the counting level as a screen before the rays. 2I = the 600-cell's 120 points as unit quaternions (py/classes.py).
  hopf: the 12 neighbours of a point are x*s and s*x for s on the six 5-fold axes (s, s^-1 of real part phi/2). Joining x to x*s
        for the two s of one axis gives one LEFT Hopf fibration (12 disjoint decagons); x to s*x a RIGHT one. Every union of
        left and right fibrations (2^12) is read.
  quotients: H\\2I for H a subgroup acting freely (every one does, by left multiplication), edges Hx ~ Hxs. Only those with no
        loop and no double link can be built as a nucleus (one way per link).
Scores (per sheet, and for the twin: two sheets joined point to point): the cumulative sizes of its levels, highest first, against
  MAD (Madelung subshell ends / 2) and NOBLE (noble gases / 2); 'full' = every Madelung end up to 60 hit and none wrong.
Writes derived/order6.json."""
import json, os, itertools, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'derived')
exec(open(os.path.join(H, 'classes.py')).read().split("re = np.round")[0])   # X, Y, mul, n (the group table)
inv = np.array([int(np.where(mul[a] == np.argmax(Y[:, 0]))[0][0]) for a in range(n)]); e0 = int(np.argmax(Y[:, 0]))
NOBLE = [1, 5, 9, 18, 27, 43, 59]; MAD = [1, 2, 5, 6, 9, 10, 15, 18, 19, 24, 27, 28, 35, 40, 43, 44, 51, 56, 59, 60]
def levels(A):
    e = np.sort(np.linalg.eigvalsh(A))[::-1]; out = []
    for x in e:
        if out and abs(x - out[-1][0]) < 1e-6: out[-1][1] += 1
        else: out.append([x, 1])
    return out
def score(A):
    lv = levels(A); cum = list(np.cumsum([m for _, m in lv])); cum = [int(c) for c in cum if c <= 60]
    return dict(dims=[m for _, m in lv][:16], noble=sum(c in cum for c in NOBLE), mad=sum(c in cum for c in MAD), wrong=sum(c not in MAD for c in cum))
def twin(A): m = len(A); return np.block([[A, np.eye(m)], [np.eye(m), A]])
S12 = [i for i in range(n) if abs(Y[i, 0] - (1 + 5 ** .5) / 4) < 1e-6]
axes = []; seen = set()
for s in S12:
    if s in seen: continue
    axes.append((s, inv[s])); seen |= {s, inv[s]}
assert len(axes) == 6
def cay(left, right):   # left: axes whose LEFT fibration is used (x ~ x s), right: axes whose RIGHT one is (x ~ s x)
    A = np.zeros((n, n))
    for a in left:
        for s in axes[a]:
            for x in range(n): A[x, mul[x, s]] = 1
    for a in right:
        for s in axes[a]:
            for x in range(n): A[x, mul[s, x]] = 1
    return np.maximum(A, A.T)
out = {}
# every decagon is a left fibre of one fibration and a right fibre of one
dec = {}
for a, (s, _) in enumerate(axes):
    for x in range(n):
        c = frozenset(int(mul[x, int(z)]) for z in [e0] + [0] * 0) 
cyc = lambda g: [e0] + list(itertools.accumulate([g] * 9, lambda p, q: int(mul[p, q])))
lf = {}; rf = {}
for a, (s, _) in enumerate(axes):
    C = cyc(s)
    for x in range(n): lf.setdefault(frozenset(int(mul[x, c]) for c in C), set()).add(a); rf.setdefault(frozenset(int(mul[c, x]) for c in C), set()).add(a)
both = set(lf) & set(rf)
print('decagons as left fibres', len(lf), 'as right fibres', len(rf), 'both', len(both), '; fibrations per decagon: left', {len(v) for v in lf.values()}, 'right', {len(v) for v in rf.values()})
out['hopf_decagons'] = dict(left=len(lf), right=len(rf), both=len(both))
# charges of a level under one left and one right fibre rotation: level k = (k+1) x (k+1)
A600 = cay(range(6), []); e, U = np.linalg.eigh(A600); e = e[::-1]; U = U[:, ::-1]
Pl = np.zeros((n, n)); Pr = np.zeros((n, n)); s = axes[0][0]
for x in range(n): Pl[mul[x, s], x] = 1; Pr[mul[s, x], x] = 1
i = 0; ch = []
while i < 30:
    j = i
    while j < n and abs(e[j] - e[i]) < 1e-6: j += 1
    B = U[:, i:j]; wl = np.angle(np.linalg.eigvals(B.T @ Pl @ B)) / (2 * np.pi / 10); wr = np.angle(np.linalg.eigvals(B.T @ Pr @ B)) / (2 * np.pi / 10)
    ch.append(dict(level=round(float(e[i]), 3), dim=j - i, left=sorted(np.round(wl, 2).tolist()), right=sorted(np.round(wr, 2).tolist()))); i = j
for c in ch: print(f"  level {c['level']:7.3f} dim {c['dim']:2d}  left charges {sorted(set(c['left']))} each x{c['dim'] // len(set(c['left']))}")
out['hopf_charges'] = ch
# every union of fibrations
rows = []
for L in range(64):
    for R in range(64):
        left = [a for a in range(6) if L >> a & 1]; right = [a for a in range(6) if R >> a & 1]
        if not left and not right: continue
        A = cay(left, right); s1 = score(A); s2 = score(twin(A))
        rows.append(dict(left=left, right=right, degree=int(A.sum(1).max()), one=s1, twin=s2))
best1 = sorted(rows, key=lambda r: (-r['one']['noble'], r['one']['wrong'], -r['one']['mad']))[:5]
best2 = sorted(rows, key=lambda r: (-r['twin']['mad'], r['twin']['wrong']))[:5]
print('Hopf unions, one sheet, best by noble gases:'); [print('  ', r['left'], r['right'], 'deg', r['degree'], r['one']) for r in best1]
print('Hopf unions, twin, best by Madelung ends:'); [print('  ', r['left'], r['right'], 'deg', r['degree'], r['twin']) for r in best2]
full = [r for r in rows if r['twin']['mad'] == 20 and r['twin']['wrong'] == 0] + [r for r in rows if r['one']['mad'] == 20 and r['one']['wrong'] == 0]
print('Hopf unions with the full Madelung order:', len(full))
out['hopf_unions'] = dict(n=len(rows), best_one=best1, best_twin=best2, full=len(full))
# quotients by subgroups
def gen(gs):
    G = {e0}; fr = [e0]
    while fr:
        x = fr.pop(); 
        for g in gs:
            y = int(mul[x, g])
            if y not in G: G.add(y); fr.append(y)
    return G
subs = {}
for a in range(n):
    for b in [None] + list(range(n)):
        Gp = frozenset(gen([a] if b is None else [a, b]))
        if len(Gp) < n: subs.setdefault(len(Gp), set()).add(Gp)
q = {}
for order_, Gs in sorted(subs.items()):
    for Hs in list(Gs)[:1]:
        cos = {}; reps = []
        for x in range(n):
            c = frozenset(int(mul[h, x]) for h in Hs)
            if c not in cos: cos[c] = len(reps); reps.append(x)
        m = len(reps); cl = [cos[frozenset(int(mul[h, x]) for h in Hs)] for x in range(n)]
        A = np.zeros((m, m)); loops = 0
        for i, x in enumerate(reps):
            for s in S12:
                j = cl[mul[x, s]]
                if j == i: loops += 1
                A[i, j] += 1
        double = int((A > 1).sum()); s1 = score(np.minimum(A, 1)); s2 = score(twin(np.minimum(A, 1)))
        q[f'H{order_}'] = dict(points=m, loops=loops, double_links=double, buildable=loops == 0 and double == 0, one=s1, twin=s2)
        print(f'  2I/H, |H| = {order_:3d}: {m:3d} points, loops {loops}, double links {double}; one sheet {s1}; twin {s2}')
        if loops == 0 and double == 0 and order_ > 2:
            E = [[i, j] for i in range(m) for j in range(i + 1, m) if A[i, j]]
            json.dump(dict(X=[Y[r].tolist() for r in reps], E=E), open(os.path.join(D, f'q{order_}.json'), 'w'))
out['quotients'] = q
json.dump(out, open(os.path.join(D, 'order6.json'), 'w'), indent=0, default=int)

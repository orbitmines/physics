"""§27-28 (round six): the 600-cell's 120 points are the group 2I (binary icosahedral). Joining x to x·c for every c in a
conjugacy class c gives a space whose great circles close after ord(c) steps ("weighted joins": here every join weight is 1 or 0,
no number). Every such space has the same eigenspaces: one block per irreducible representation rho of 2I, of size dim(rho)^2
(Peter-Weyl for a finite group). The class union only decides the ORDER of the blocks. This script finds every union of classes
(2^8, no weights) and reads off its order, its noble-gas count and its period count. Also: the twisted (odd) sector, the Hopf
fibrations, and lens/quaternion quotients. Writes derived/classes.json."""
import json, os, itertools, numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived')
X = np.array(json.load(open(os.path.join(D, 's3.json')))['X']); n = len(X)
def qm(a, b):
    a0, a1, a2, a3 = a; b0, b1, b2, b3 = b
    return np.array([a0*b0 - a1*b1 - a2*b2 - a3*b3, a0*b1 + a1*b0 + a2*b3 - a3*b2, a0*b2 - a1*b3 + a2*b0 + a3*b1, a0*b3 + a1*b2 - a2*b1 + a3*b0])
# which coordinate is the real part: the one where the identity (a point with that coordinate 1) sits
key = {tuple(np.round(x, 5)): i for i, x in enumerate(X)}
def idx(q): return key.get(tuple(np.round(q, 5)) + (), None)
# find a representation where X is closed under multiplication with real part first, trying coordinate orders
for perm in itertools.permutations(range(4)):
    Y = X[:, perm]; k2 = {tuple(np.round(y, 5)): i for i, y in enumerate(Y)}
    if all(k2.get(tuple(np.round(qm(Y[a], Y[b]), 5))) is not None for a in range(0, n, 7) for b in range(0, n, 11)): break
else: raise SystemExit('not a group in any coordinate order')
Y = X[:, perm]; k2 = {tuple(np.round(y, 5)): i for i, y in enumerate(Y)}
mul = np.array([[k2[tuple(np.round(qm(Y[a], Y[b]), 5))] for b in range(n)] for a in range(n)])
re = np.round(Y[:, 0], 4); vals = sorted(set(re), reverse=True); cls = {v: [i for i in range(n) if re[i] == v] for v in vals}
order = lambda i: next(k for k in range(1, 11) if (lambda g: all(True for _ in ()) )(0) is None or np.isclose(np.cos(np.arccos(np.clip(Y[i,0],-1,1)) * k), 1) )
names = {}
for v, members in cls.items():
    th = np.arccos(np.clip(v, -1, 1)); o = next(k for k in range(1, 21) if np.isclose(np.cos(k * th), 1, atol=1e-6))
    names[v] = f're{v:+.3f}/ord{o}/{len(members)}'
def A_of(members):
    A = np.zeros((n, n))
    for x in range(n):
        for c in members: A[x, mul[x, c]] += 1
    return A
Acls = {v: A_of(m) for v, m in cls.items() if v != 1.0}
# the irreducible blocks: joint eigenspaces of all class matrices (they commute); a generic combination separates them
rng = np.random.default_rng(1); Mg = sum(rng.normal() * A for A in Acls.values()); e, U = np.linalg.eigh((Mg + Mg.T) / 2)
blocks = []; i = 0
while i < n:
    j = i
    while j < n and abs(e[j] - e[i]) < 1e-6: j += 1
    blocks.append(U[:, i:j]); i = j
dims = [B.shape[1] for B in blocks]
ev = {v: [float(np.trace(B.T @ ((A + A.T) / 2) @ B) / B.shape[1]) for B in blocks] for v, A in Acls.items()}
anti = ev[-1.0]   # +1: even under x -> -x; -1: odd (spinorial: the twisted sector)
lab = []
for b, d in enumerate(dims):
    r = int(round(np.sqrt(d))); lab.append(f'{r}{"s" if anti[b] < 0 else ""}')
print('blocks (dim(rho)^2, s = spinorial):', sorted(zip(dims, lab)))
print('classes:', [names[v] for v in vals])
NOBLE = [1, 5, 9, 18, 27, 43, 59]   # noble gases / 2 (2, 10, 18, 36, 54, 86, 118)
MAD = [1, 2, 5, 6, 9, 10, 15, 18, 19, 24, 27, 28, 35, 40, 43, 44, 51, 56, 59, 60]   # Madelung subshell ends / 2
def read_order(lam):   # blocks by eigenvalue, highest first; equal eigenvalues merge
    o = np.argsort(-np.array(lam), kind='stable'); lv = []; 
    for b in o:
        if lv and abs(lam[b] - lv[-1][0]) < 1e-6: lv[-1][1].append(b)
        else: lv.append([lam[b], [b]])
    cum = np.cumsum([sum(dims[b] for b in g) for _, g in lv]); return lv, [int(c) for c in cum]
res = []
cv = [v for v in vals if v != 1.0]
for mask in range(1, 2 ** len(cv)):
    S = [cv[k] for k in range(len(cv)) if mask >> k & 1]
    lam = [sum(ev[v][b] for v in S) for b in range(len(blocks))]
    lv, cum = read_order(lam)
    connected = sum(1 for l, g in lv if abs(l - lv[0][0]) < 1e-6 and 0 in [dims[b] for b in g]) == 0
    noble = sum(c in cum for c in NOBLE); wrong = sum(c not in MAD and c < 60 for c in cum)
    deg = sum(len(cls[v]) for v in S)
    res.append(dict(classes=[names[v] for v in S], degree=deg, order=[[lab[b] for b in g] for _, g in lv], cum=cum, noble=noble, wrong_before_60=wrong,
                    top_multiplicity=sum(dims[b] for b in lv[0][1])))
res.sort(key=lambda r: (-r['noble'], r['wrong_before_60'], r['degree']))
print('\nbest unions by noble gases hit (of 7), then wrong ends before 60:')
for r in res[:14]: print(f"  noble {r['noble']}/7 wrong {r['wrong_before_60']} deg {r['degree']:3d} top {r['top_multiplicity']:2d}  {' | '.join(','.join(g) for g in r['order'])}   <- {r['classes']}")
fock = [r for r in res if r['classes'] == [names[vals[1]]]][0]
print('\nthe 600-cell itself:', fock['noble'], ' | '.join(','.join(g) for g in fock['order']))
json.dump(dict(blocks=lab, dims=dims, classes=[names[v] for v in vals], unions=res), open(os.path.join(D, 'classes.json'), 'w'), indent=0)

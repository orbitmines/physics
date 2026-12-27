"""EL-3 / EL-4 on the shape: the twin 3-sphere + pole sign's subshell energies, the gaps between successive subshells in
filling order, against the noble gases (where the big gaps should be) and the Madelung exceptions (where small gaps should be)."""
import sys, numpy as np
sys.path.insert(0, '/home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/py')
from twin import twin, w2
from targets import MADELUNG
def levels(delta, eps=1e-4):
    e = np.linalg.eigvalsh(-twin(1.) + np.diag(delta * w2)); g = []
    for x in e:
        if g and x - g[-1][1] < eps: g[-1][1] = x; g[-1][2] += 1; g[-1][3].append(x)
        else: g.append([x, x, 1, [x]])
    out = []; k = 0; sheet = 0; seen = 0; carry = None
    for lo, hi, m, xs in g:
        if carry: m += carry[0]; xs = carry[1] + xs; carry = None
        if m % 2 == 0: carry = (m, xs); continue
        l = (m - 1) // 2
        if l > k or k > 3: break
        out.append(((2 * k + 1 + sheet - l, l), float(np.mean(xs)))); seen += m
        if seen == (k + 1) ** 2: seen = 0; k, sheet = (k, 1) if sheet == 0 else (k + 1, 0)
    return out
L = 'spdf'
for delta in [float(x) for x in (sys.argv[1:] or ['0.3', '0.1', '0.03'])]:
    lv = levels(delta); names = [f'{n}{L[l]}' for (n, l), _ in lv]
    same = next((i for i, (a, b) in enumerate(zip([s for s, _ in lv], MADELUNG)) if a != b), len(lv))
    Zs, gaps, Z = [], [], 0
    for i in range(len(lv) - 1):
        (n, l), E = lv[i]; Z += 2 * (2 * l + 1); Zs.append(Z); gaps.append(lv[i + 1][1] - E)
    gaps = np.array(gaps); order = np.argsort(-gaps)
    noble = [2, 10, 18, 36, 54, 86]
    top = sorted(Zs[i] for i in order[:6])
    print(f'delta {delta}: order = Madelung for {same} subshells; {" ".join(names[:19])}')
    print(f'   the six biggest gaps close at Z = {top}  (noble gases {noble}); hits {len(set(top) & set(noble))}/6')
    print('   gap after each subshell (Z closed: gap):', ' '.join(f'{names[i]}@{Zs[i]}:{gaps[i]:.3f}' for i in range(min(18, len(gaps)))))
    # EL-4: exceptions sit at the boundaries ns/(n-1)d and (n-2)f/(n-1)d; the boundary gaps there against all other gaps
    bound = {('4s', '3d'), ('5s', '4d'), ('6s', '4f'), ('4f', '5d'), ('7s', '5f'), ('5f', '6d')}
    at = [i for i in range(len(gaps)) if (names[i], names[i + 1]) in bound]
    rest = [i for i in range(len(gaps)) if i not in at]
    if at: print(f'   exception boundaries {[names[i] + "/" + names[i + 1] for i in at]}: gaps {[round(gaps[i], 3) for i in at]}; median elsewhere {np.median(gaps[rest]):.3f}; their ranks among {len(gaps)} (1 = smallest) {[int(np.argsort(np.argsort(gaps))[i]) + 1 for i in at]}')

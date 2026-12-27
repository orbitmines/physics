# does a link's next wholeness follow from its two even neighbours (circle distance 2)? and what a link-pair closure would say
import json, sys, numpy as np
rs = json.load(open(sys.argv[1])); r0 = rs[0]; nl = len(r0['links']); nx = r0['lnext']
def walk(i, side, d):
    cur, s = i, side
    for _ in range(d):
        j, js = nx[cur][s]; cur, s = j, 1 - js
    return cur
nb = [(walk(i, 0, 2), walk(i, 1, 2)) for i in range(nl)]
W = lambda t: np.array([[1 if a > 6 and b > 6 else 0 for a, b in r['pairlog2'][str(t)]] for r in rs])
print('t   whole(t+1) rays | P(new whole | both even nbrs whole, one, none) | predicted: from rays joint of nbrs, from nbrs taken independent')
for t in [30, 34, 38, 44, 50, 56]:
    A, B = W(t), W(t + 1); tab = np.zeros((3, 2))
    for s in range(len(rs)):
        for i in range(nl):
            k = A[s, nb[i][0]] + A[s, nb[i][1]]; tab[k, 0] += 1; tab[k, 1] += B[s, i]
    c = tab[:, 1] / np.maximum(tab[:, 0], 1)
    m = A.mean(0); joint = indep = 0.0
    for i in range(nl):
        a, b = nb[i]; p2 = (A[:, a] * A[:, b]).mean(); p1 = m[a] + m[b] - 2 * p2; p0 = 1 - p2 - p1
        joint += c[2] * p2 + c[1] * p1 + c[0] * p0
        q2 = m[a] * m[b]; q1 = m[a] + m[b] - 2 * q2; q0 = 1 - q2 - q1
        indep += c[2] * q2 + c[1] * q1 + c[0] * q0
    print(t, f'{B.sum(1).mean():8.1f}        | {c[2]:.2f} {c[1]:.2f} {c[0]:.2f} (n {int(tab[2,0])} {int(tab[1,0])} {int(tab[0,0])}) | {joint:6.1f} {indep:6.1f}')

# does the cloud's quadrupole follow where the broken loops sit? cosine between the cloud's traceless quadrupole (net polarity) and
# that of the broken loops' link midpoints, against the same with random loop sets of equal size
import json, sys, numpy as np
sys.path.insert(0, '/tmp/claude-1000/s/682900924797/scratchpad/hyd/py'); from subs import cycles
H = '/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
WIN = [(14, 23), (28, 37), (54, 63), (80, 89), (106, 115)]
def Q(dirs, w):
    d = dirs / np.linalg.norm(dirs, axis=1, keepdims=True); M = np.einsum('i,ij,ik->jk', w, d, d); return M - np.trace(M) / 3 * np.eye(3)
cos = lambda a, b: float((a * b).sum() / np.sqrt((a * a).sum() * (b * b).sum()))
rng = np.random.default_rng(0)
for n in sys.argv[1:]:
    for r in json.load(open(H + f'rsnap_{n}.json')):
        cyc = cycles(r); P = np.array(r['cpos'], float); lp = np.array(r['lpos'], float); mid = lp.mean(1)
        for k in range(1, 5):
            a, b = WIN[k]; v = np.array(r['cloud'][k]); Qc = Q(P, v)
            st = r['pairlog2'][str(b)]; brk = [c for c in cyc if not all(st[i][0] > 6 and st[i][1] > 6 for i in c)]
            if not brk: continue
            def Qset(cs): idx = [i for c in cs for i in c if np.isfinite(mid[i]).all() and np.linalg.norm(mid[i]) > 1e-9]; return Q(mid[idx], np.ones(len(idx)))
            c0 = cos(Qc, Qset(brk)); null = [cos(Qc, Qset([cyc[j] for j in rng.choice(len(cyc), len(brk), replace=False)])) for _ in range(300)]
            print(f'{n} seed {r["seed"]} after hit {k}: broken {len(brk):3d}  cos(cloud Q, broken-loop Q) {c0:+.2f}  random sets {np.mean(null):+.2f}±{np.std(null):.2f}  z {(c0 - np.mean(null)) / np.std(null):+.1f}')

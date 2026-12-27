# energy as frequency on the nucleus: per run (seed mean) loops whole, + on closed ways, − reaching closed ways, cuts, after one region
import json, sys, numpy as np
sys.path.insert(0, '/tmp/claude-1000/s/682900924797/scratchpad/hyd/py'); from subs import cycles
for f in sys.argv[1:]:
    rs = json.load(open(f)); cyc = cycles(rs[0]); out = {}
    for t in (24, 26, 28, 30, 34, 40, 50, 60):
        W, P, M = [], [], []
        for r in rs:
            st = r['pairlog2'][str(t)]; W.append(sum(all(st[i][0] > 6 and st[i][1] > 6 for i in c) for c in cyc))
            P.append(sum((a > 6) + (b > 6) for a, b in st)); M.append(sum((0 < a <= 6) + (0 < b <= 6) for a, b in st))
        out[t] = (np.mean(W), np.mean(P), np.mean(M))
    mx = max(out[t][2] for t in out)
    print(f'{f:<22} cuts {np.mean([r["cuts"] for r in rs]):5.1f}  max − on closed ways {mx:5.1f}  ' + ' '.join(f't{t}:{w:5.1f}/{p:6.1f}' for t, (w, p, m) in out.items()))

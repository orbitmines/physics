"""§20 do the two copies stay a degenerate pair under the rules? For the lowest twin families (0: 1 state, 1: 1, 2: 4, 3: 4),
decay rate of the copies' sum (A+B) and difference (A-B), on two halves of the coin starts (8 + 8), so the halves give the
noise. Equal within noise = the pair survives being joined through the lattice."""
import json, os, sys, numpy as np
import modes3 as m
F = m.fams(m.M_of('s3', 'S3x2', '1')); n2 = 240; out = {}
def rate(runs, part, k):
    E = np.mean([((part(v) @ F[k][1]) ** 2).sum(1) for _, v in runs], 0); t = np.arange(8, 39)
    return float(-np.polyfit(t, np.log(np.maximum(E[t - 1], 1e-30)), 1)[0])
S = lambda v: (v[:, :n2] + v[:, n2:]) / np.sqrt(2); Dd = lambda v: (v[:, :n2] - v[:, n2:]) / np.sqrt(2)
TAGS = sys.argv[1:] or ['rC_radial', 'rC_shuffle', 'rCH_radial', 'rCH_shuffle', 'fC_radial', 'fC_shuffle']
for tag in TAGS:
    runs = m.load(tag)
    if len(runs) < 4: continue
    h = [runs[0::2], runs[1::2]]; row = {}
    for k in range(4):
        s = [rate(x, S, k) for x in h]; d = [rate(x, Dd, k) for x in h]
        a = rate(runs, lambda v: v[:, :n2], k); b = rate(runs, lambda v: v[:, n2:], k)
        row[k] = dict(sum=s, diff=d, split=float(np.mean(s) - np.mean(d)), noise=float((abs(s[0] - s[1]) + abs(d[0] - d[1])) / 2), A=a, B=b)
    out[tag] = row
    print(tag, len(runs), ' | '.join(f"fam {k}: A+B {np.mean(r['sum']):+.3f} A-B {np.mean(r['diff']):+.3f} split {r['split']:+.3f} noise {r['noise']:.3f}" for k, r in row.items()))
old = json.load(open(os.path.join(m.D, 'copies.json'))) if os.path.exists(os.path.join(m.D, 'copies.json')) else {}
old.update(out); json.dump(old, open(os.path.join(m.D, 'copies.json'), 'w'), indent=0)

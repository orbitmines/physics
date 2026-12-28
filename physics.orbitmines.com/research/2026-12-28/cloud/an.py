# Cloud analysis: per shell net polarity (lattice ways) and charge, mean over T0..TT; enclosed Q(r) incl. joined ways;
# rays: mean over seeds, intact minus none twin, SE over seeds. Usage: python3 an.py
import json, glob, math, os
here = os.path.dirname(os.path.abspath(__file__))
def load(f):
    d = json.load(open(f)); Q = d['Q']; m = d['mean']; S = d['RB'] + 1
    sh = [m[s*Q:(s+1)*Q] for s in range(S)]
    return d, [v[0]-v[1] for v in sh], [v[2]-v[3] for v in sh], [v[4]-v[5] for v in sh], [v[0]+v[1] for v in sh]
def enc(net, jn):
    out, a = [], 0
    for s in range(len(net)): a += net[s] + jn[s]; out.append(a)
    return out
for k in ['lit', 'nolight']:
    f = f'{here}/f_{k}.json'
    if os.path.exists(f):
        d, net, ch, jn, tot = load(f); print(f'== field {k}: T0 {d["T0"]} TT {d["TT"]}; joined net {sum(jn):.1f}')
        e = enc(net, jn)
        for s in range(len(net)): print(f'  r {s:2d} n {d["nsh"][s]:6.0f}  lattice net pol {net[s]:9.3f}  per point {net[s]/max(1,d["nsh"][s]):+.2e}  Q_enc {e[s]:9.2f}  charge {ch[s]:.3f}')
        ser = d['series']; print('  series (t, inner, outer, joined):', [[round(x, 1) for x in r] for r in ser[::10]])
for k in ['lit', 'nolight']:
    A = sorted(glob.glob(f'{here}/r_{k}_*.json')); B = {os.path.basename(f).split('_')[-1]: f for f in glob.glob(f'{here}/r_none_*.json')}
    if not A: continue
    diffs = []; jns = []
    for f in A:
        s = os.path.basename(f).split('_')[-1]
        d, net, ch, jn, tot = load(f); jns.append(sum(jn))
        if s in B: _, n2, _, _, _ = load(B[s]); diffs.append([a - b for a, b in zip(net, n2)])
        else: diffs.append(net)
    n = len(diffs); S = len(diffs[0])
    print(f'== rays {k}: {n} seeds ({len(B)} twins); joined net mean {sum(jns)/n:.1f}')
    a = 0
    for s in range(S):
        xs = [x[s] for x in diffs]; mu = sum(xs)/n; se = math.sqrt(sum((x-mu)**2 for x in xs)/max(1, n-1)/n) if n > 1 else float('nan'); a += mu
        print(f'  r {s:2d} net pol (less twin) {mu:9.2f} ± {se:6.2f}   enclosed lattice {a:9.1f}')

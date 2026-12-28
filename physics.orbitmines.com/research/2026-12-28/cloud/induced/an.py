import json, sys, glob
# the nucleus's own cloud: charge and polarity a point, by shell, intact minus its twin; Q_enc(r) the difference summed within r
def load(f):
    d = json.load(open(f)); Q = d['Q']; m = d['mean']; n = d['nsh']; R = d['RB'] + 1
    ch = [m[s*Q+2]-m[s*Q+3]+m[s*Q+6]-m[s*Q+7] for s in range(R)]; po = [m[s*Q]-m[s*Q+1]+m[s*Q+4]-m[s*Q+5] for s in range(R)]
    lit = [sum(m[s*Q+k] for k in (0,1,4,5)) for s in range(R)]
    return ch, po, lit, n
for lv in sorted({f.split('_')[0] for f in glob.glob('*_intact.json')}):
  for th in ['main', 'r1_hpm']:
    try: a, b = load(f'{lv}_{th}_intact.json'), load(f'{lv}_{th}_none.json')
    except FileNotFoundError: continue
    n = a[3]; print(f'{lv} {th}: shell, charge a point intact / twin, Q_enc(r) intact − twin, polarity a point intact / twin, rays a point intact / twin')
    qe = 0
    for s in range(len(n)):
        qe += a[0][s] - b[0][s]
        print(f'  r {s:2d} n {n[s]:5.0f}  q {a[0][s]/n[s]:+.4f} / {b[0][s]/n[s]:+.4f}  Qenc {qe:+8.1f}  p {a[1][s]/n[s]:+.3f} / {b[1][s]/n[s]:+.3f}  lit {a[2][s]/n[s]:.3f} / {b[2][s]/n[s]:.3f}')

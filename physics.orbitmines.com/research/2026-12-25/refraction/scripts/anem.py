# polarity from one (+,+) sender (XOR+XOR, field, box 20 open, 120 ticks): sum P, Q, N over the box; the outward polarity flux through
# each whole shell (constant = unscreened); p(r) against 1/r - 1/10. Coulomb: B's push along x, like (A charge +1) and unlike (-1), R 8
import json, sys, glob, numpy as np
for r in sys.argv[1:]:
    try: d = json.load(open(f'../data/em/pol_{r}.json'))
    except Exception: continue
    pr = {p['r']: p for p in d['prof']}; s = d['series'][-1]
    fl = ' '.join(f"{k}:{pr[k]['shellFp']:.3f}" for k in range(1, 10)); rat = ' '.join(f"{pr[k]['p'] / (1 / k - 1 / 10):.3f}" for k in (2, 4, 6, 8))
    cl = []
    for q in ('1', '-1'):
        try: c = json.load(open(f'../data/em/coul_{r}_{q}.json')); cl.append(np.mean(c['hist'][-4:]))
        except Exception: cl.append(np.nan)
    odd = (cl[0] - cl[1]) / 2
    print(f"{r}: ΣP {s['P']:.2f} ΣQ {s['Q']:.2f} ΣN {s['N']:.2f} at t{s['t']} | shell p-flux r1-9 {fl} | p/(1/r-1/10) r2,4,6,8 {rat} | Coulomb R8 like {cl[0]:.3e} unlike {cl[1]:.3e} odd {odd:+.3e}")

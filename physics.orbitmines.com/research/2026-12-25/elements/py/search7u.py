"""§28.1 direct search on the rays: every class union read by py/modes6.read (complete masks only, 8 starts), scored on one sheet
against the noble gases and Madelung ends, both readings (slowest first, fastest first). Writes derived/modes7u.json."""
import json, os, glob, sys, numpy as np, contextlib, io
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import modes6 as m
RAW = m.RAW; D = m.D; RE = [0.809, 0.5, 0.309, 0.0, -0.309, -0.5, -0.809, -1.0]
res = {}
for mask in range(1, 256):
    if len(glob.glob(RAW + f'7u_cu{mask}_*.json')) < 8: continue
    r = m.read(f'7u_cu{mask}')
    r['classes'] = [RE[k] for k in range(8) if mask >> k & 1]; res[mask] = r
best = lambda key: sorted(res.values(), key=lambda r: (-r[key]['noble'], r[key]['wrong'], -r[key]['mad']))
print('masks read:', len(res))
for key in ('shape_score', 'rays_score', 'rays_rev_score'):
    print(key)
    for r in best(key)[:5]:
        h = r['halves_score'] if key == 'rays_score' else r['halves_rev_score'] if key == 'rays_rev_score' else None
        print(f"   {str(r['classes']):42s} noble {r[key]['noble']} wrong {r[key]['wrong']} mad {r[key]['mad']}  tau {r['tau']:+.2f}" + (f"  halves noble {h[0]['noble']}/{h[1]['noble']} wrong {h[0]['wrong']}/{h[1]['wrong']}" if h else ''))
last1 = sum(r['last'] == 1 for r in res.values()); print('uniform family fastest in', last1, 'of', len(res))
taus = np.array([r['tau'] for r in res.values()]); print('tau: median %.2f, max %.2f, min %.2f' % (np.median(taus), taus.max(), taus.min()))
json.dump({str(k): {kk: v[kk] for kk in ('classes', 'dims', 'rates', 'tau', 'tau_halves', 'shape_score', 'rays_score', 'rays_rev_score', 'halves_score', 'halves_rev_score', 'last')} for k, v in res.items()}, open(os.path.join(D, 'modes7u.json'), 'w'), indent=0)

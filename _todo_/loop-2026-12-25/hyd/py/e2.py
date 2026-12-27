"""E2: the held test body's momentum gain per tick (x, outward positive) over t lo..hi, per seed, nucleus against none."""
import json, sys, numpy as np
lo, hi = 40, 160
def rate(tag, k=0):
    out = []
    for run in json.load(open(f'rsnap_{tag}.json')):
        r = {x['t']: x['mom'] for x in run['rows']}
        ts = np.array([t for t in r if lo <= t <= hi]); px = np.array([r[t][k] for t in ts])
        out.append(np.polyfit(ts, px, 1)[0])
    return np.array(out)
def cat(tags, k): return np.concatenate([rate(t, k) for t in tags.split('+')])
for a, b in [p.split(',') for p in sys.argv[1:]]:
    A, B = cat(a, 0), cat(b, 0); d = A - B
    ctl = np.concatenate([cat(a, k) - cat(b, k) for k in (1, 2)])
    print(f'{a} - {b}: body dp_x/dt {A.mean():+.3f} vs {B.mean():+.3f} per tick; diff {d.mean():+.3f} ± {d.std(ddof=1) / np.sqrt(len(d)):.3f} (seeds {len(d)}; + = pushed outward); control y,z diff {ctl.mean():+.3f} ± {ctl.std(ddof=1) / np.sqrt(len(ctl)):.3f}')

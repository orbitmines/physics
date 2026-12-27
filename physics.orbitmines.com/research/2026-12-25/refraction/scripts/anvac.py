# rays vacuum per reading: plateau (mean of ticks 100-200 over seeds), the 5-tick running mean's first tick within 1% (settling), net turns
import json, glob, sys, numpy as np
for r in sys.argv[1:]:
    fs = sorted(glob.glob(f'../data/vac/vac_{r}_*.json'));
    if not fs: continue
    ds = [json.load(open(f)) for f in fs]; R = np.array([d['rho'] for d in ds]); pl = R[:, 100:].mean(1); m = R.mean(0); sm = np.convolve(m, np.ones(5) / 5, 'valid'); P = pl.mean()
    st = next(i for i in range(len(sm)) if all(abs(sm[i:] / P - 1) < .01)) + 2
    print(f'{r}: ρ {P:.4f} ± {pl.std(ddof=1) / np.sqrt(len(pl)) if len(pl) > 1 else 0:.4f} (seeds {len(pl)}), within 1% by tick {st}, first ticks {np.round(m[:6], 3).tolist()}, net turns a lit way {np.mean([d["turnsNet"] for d in ds]):.3f}')

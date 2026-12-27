"""TF-Latter states for Z = 1..108 (Z the only input), saved to derived/tfl.json; densities for the pictured atoms."""
import json, os, numpy as np
from multiprocessing import Pool
from tfl import states
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived')
PICT = [1, 2, 3, 6, 10, 11, 18, 26, 36, 54]
def one(Z):
    r, s = states(Z)
    keep = [dict(n=t['n'], l=t['l'], E=float(t['E']), r_mean=t['r_mean'], r_peak=t['r_peak']) for t in s]
    dens = None
    if Z in PICT:
        left = Z; D = np.zeros_like(r)
        for t in s:
            if left <= 0: break
            k = min(2 * (2 * t['l'] + 1), left); D += k * t['P'] ** 2; left -= k
        dens = dict(r=r[::5].tolist(), D=D[::5].tolist())
    return Z, keep, dens
if __name__ == '__main__':
    with Pool(10) as p: res = p.map(one, range(1, 109))
    json.dump({Z: k for Z, k, _ in res}, open(os.path.join(OUT, 'tfl.json'), 'w'))
    json.dump({Z: d for Z, _, d in res if d}, open(os.path.join(OUT, 'tfl_density.json'), 'w'))
    print('done')

# the rays' ring cavity (cav.ts, N 16 x 12 x 12 wrapped, 512 ticks): the autocorrelation of j_x(k) (longitudinal) fitted as
# e^{-g t} cos(w t), and of j_y(k) (shear) as e^{-g t}: c = w/k, Q = w/g, nu = g_T/k^2
import json, sys, numpy as np
from scipy.optimize import curve_fit
osc = lambda t, g, w: np.exp(-g * t) * np.cos(w * t); dec = lambda t, g: np.exp(-g * t)
for f in sys.argv[1:]:
    d = json.load(open(f)); T, MS, N = d['T'], d['MS'], d['N']; out = []
    for m in range(1, 4):
        k = 2 * np.pi * m / N; r = []
        for blk in (1, 2):
            a = np.array(d['re'][blk * MS + m - 1]) + 1j * np.array(d['im'][blk * MS + m - 1]); a -= a.mean(); L = 40
            ac = np.array([np.mean(a[:T - l] * np.conj(a[l:])).real for l in range(L)]); ac /= ac[0]; t = np.arange(L)
            if blk == 1:
                try: (g, w), _ = curve_fit(osc, t, ac, p0=[.2, .8 * k], bounds=([0, 0], [5, 4])); r.append(f'c {w / k:.2f} Q {w / g:.1f}')
                except Exception: r.append('c ?')
            else:
                try: (g,), _ = curve_fit(dec, t[:15], ac[:15], p0=[.1], bounds=([0], [5])); r.append(f'ν {g / k**2:.3f}')
                except Exception: r.append('ν ?')
        out.append(f'm{m} k{k:.2f}: ' + ', '.join(r))
    print(f.split('/')[-1], ' ; '.join(out))

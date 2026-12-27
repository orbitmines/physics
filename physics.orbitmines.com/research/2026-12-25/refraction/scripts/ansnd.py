# sound speed (L: j_x(k) ~ A e^{-g t} cos(w t + p)) and shear viscosity (T: j_y(k) ~ A e^{-g t}, nu = g / k^2) per reading
import json, sys, numpy as np
from scipy.optimize import curve_fit
osc = lambda t, A, g, w, p: A * np.exp(-g * t) * np.cos(w * t + p)
for f in sys.argv[1:]:
    d = json.load(open(f)); N = d['N']; out = []
    for m in d['MS']:
        k = 2 * np.pi * m / N; L = np.array(d['res']['L'][str(m)]); T = np.array(d['res']['T'][str(m)]); t = np.arange(len(L))
        try: (A, g, w, p), _ = curve_fit(osc, t, L / L[0], p0=[1, .05, .9 * k, 0], maxfev=20000); res = np.sqrt(np.mean((L / L[0] - osc(t, A, g, w, p)) ** 2))
        except Exception as e: g = w = res = np.nan
        tt = t[(T / T[0] > .05)]; gT = -np.polyfit(tt[2:], np.log(T[tt[2:]] / T[0]), 1)[0]
        out.append(f'm{m} k{k:.3f}: c_s {abs(w) / k:.3f} Γ_L/k² {g / k**2:.3f} (fit rms {res:.3f}) | ν {gT / k**2:.4f}')
    print(d['TREAD'], ' ; '.join(out))

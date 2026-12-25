"""Predicted against actual, counted look, the way the hydrogen states are drawn: each atom's outermost occupied orbital,
psi = R_nl(r) Y_l0 on the plane through its axis (the sign changes are the dark node rings and planes).
Top: Hartree-Fock (Koga). Bottom: Thomas-Fermi-Latter, Z the only input. Each frame its own scale (as the hydrogen films)."""
import json, os, numpy as np
from PIL import Image
from scipy.special import eval_legendre
from data import hf, radial
from tfl import states
from counted import counted, G
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived'); PICS = os.path.join(D, '..', 'pics')
ATOMS = [1, 2, 3, 6, 10, 11, 18, 26]
PX = 240; GAP = 6
def plane(Rfun, l, R):
    cell = 2 * R / G; g = (np.arange(G) + .5) * cell - R; X, Zc = np.meshgrid(g, -g); rr = np.hypot(X, Zc) + 1e-9
    return Rfun(rr) * eval_legendre(l, Zc / rr)
if __name__ == '__main__':
    H = hf(); W = len(ATOMS) * PX + (len(ATOMS) - 1) * GAP; img = np.zeros((2 * PX + GAP, W, 3), np.uint8); info = []
    for k, Z in enumerate(ATOMS):
        n, l, el, E, b = max([o for o in H[Z] if o[2] > 0], key=lambda o: o[3])
        rh = np.geomspace(1e-5, 40, 4000); Rh = radial(b, rh)
        r, ss = states(Z); t = [s for s in ss if s['n'] == n and s['l'] == l][0]; Rt = t['P'] / r
        # one frame wide enough to hold where r^2 R^2 falls to 1e-3 of its peak, in either
        def reach(r_, R_): w = r_ ** 2 * R_ ** 2; return r_[np.nonzero(w > 1e-3 * w.max())[0][-1]]
        Rw = 1.05 * max(reach(rh, Rh), reach(r, Rt))
        for row, (rr_, RR_) in enumerate([(rh, Rh), (r, Rt)]):
            psi = plane(lambda x: np.interp(x, rr_, RR_), l, Rw)
            img[row * (PX + GAP):row * (PX + GAP) + PX, k * (PX + GAP):k * (PX + GAP) + PX] = counted(psi, px=PX, seed=200 + Z)
        info.append((Z, f'{n}{"spdf"[l]}', round(float(Rw), 2)))
    Image.fromarray(img).save(os.path.join(PICS, 'valence_hf_vs_tfl.jpg'), quality=88); print(info)

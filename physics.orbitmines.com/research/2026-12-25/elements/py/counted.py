"""Port of the editor's session/Orbital.ts counted look (planeOf + counted + RAMP), as hyd/py/counted.py has it:
the white-blue cloud of atom.cloud. psi on a G x G plane -> an RGB image, Poisson-counted at (psi^2 / max)^(1/4) * 14."""
import numpy as np
from PIL import Image
RAMP = np.array([[8, 9, 13], [22, 32, 62], [40, 78, 118], [127, 184, 212], [224, 168, 120], [255, 240, 220]], float)
G = 360
def ramp(t):
    x = np.clip(t, 0, .999) * (len(RAMP) - 1); i = np.floor(x).astype(int); q = (x - i)[..., None]; return RAMP[i] + (RAMP[i + 1] - RAMP[i]) * q
def splat(at, val, R, step=.5):
    """lattice points (x, z) with values -> the plane, Gaussian splats as planeOf does"""
    sig = step * .7 * 2; cell = 2 * R / G
    gx = (np.arange(G) + .5) * cell - R; gz = R - (np.arange(G) + .5) * cell; X, Z = np.meshgrid(gx, gz)
    acc = np.zeros((G, G)); wt = np.zeros((G, G))
    for (x, z), v in zip(at, val):
        if abs(x) > R + 1 or abs(z) > R + 1: continue
        g = np.exp(-((X - x) ** 2 + (Z - z) ** 2) / (2 * sig * sig)); acc += g * v; wt += g
    return np.where(wt > 1e-6, acc / np.maximum(wt, 1e-12), 0)
def radial_plane(r, f, R):
    """a spherical psi(r) laid on the plane through the middle, R the half-width"""
    cell = 2 * R / G; g = (np.arange(G) + .5) * cell - R; X, Z = np.meshgrid(g, g); rr = np.hypot(X, Z)
    return np.interp(rr, r, f, right=0)
def counted(psi, px=360, seed=12345):
    most = (psi ** 2).max()
    if not most > 0: return None
    rng = np.random.default_rng(seed); lam = np.power(np.maximum(0, psi ** 2) / most, .25) * 14
    img = ramp(.95 * rng.poisson(lam) / 14)
    return np.array(Image.fromarray(img.astype(np.uint8)).resize((px, px), Image.BILINEAR))

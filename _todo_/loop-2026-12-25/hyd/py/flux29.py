# box-52 reads, against the twin: per shell the polarity, its outward flux, charge and its flux, heading flux; and angular power
import json, sys, numpy as np
from scipy.special import sph_harm
H = '/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
X, X0 = sys.argv[1], sys.argv[2]; K = [int(k) for k in (sys.argv[3] if len(sys.argv) > 3 else '2,3').split(',')]
a = json.load(open(H + f'rsnap_{X}.json')); b = json.load(open(H + f'rsnap_{X0}.json'))
def basis(P, L=4):
    r = np.linalg.norm(P, axis=1); th = np.arccos(np.clip(P[:, 2] / r, -1, 1)); ph = np.arctan2(P[:, 1], P[:, 0]); cols = []; lab = []
    for l in range(L + 1):
        for m in range(-l, l + 1):
            Y = sph_harm(abs(m), l, ph, th); cols.append(np.sqrt(2) * (Y.imag if m < 0 else Y.real) if m else Y.real); lab.append(l)
    return np.array(cols).T, np.array(lab), r
for ra, rb in zip(a, b):
    N = np.array(ra['shellN'])
    for k in K:
        A = np.array(ra['shellAcc'][k]); B = np.array(rb['shellAcc'][k]); D = A - B; D[:, [1, 3, 4]] /= 256
        print(f'== {X} - {X0} seed {ra["seed"]} window {k}')
        print('  r   pts   dPol    dPol*r  dPol/pt   dPolFlux  dQ      dQflux   dHflux')
        for r in range(1, 27):
            if N[r]: print(f'{r:3d} {N[r]:5d} {D[r,0]:8.1f} {D[r,0]*r:8.1f} {D[r,0]/N[r]:+.4f} {D[r,1]:9.2f} {D[r,2]:7.1f} {D[r,3]:8.2f} {D[r,4]:8.2f}')
        P = np.array(ra['angPos']); Bm, lab, R = basis(P); va = np.array(ra['angAcc'][k]).reshape(-1, 3); vb = np.array(rb['angAcc'][k]).reshape(-1, 3)
        for j, nm in ((0, 'pol'), (1, 'pol flux')):
            d = (va[:, j] - vb[:, j]) / (256 if j == 1 else 1); pw = np.zeros(5)
            for sh in range(4, 10):
                m = (R >= sh) & (R < sh + 1); c, *_ = np.linalg.lstsq(Bm[m], d[m], rcond=None)
                for l in range(5): pw[l] += (c[lab == l] ** 2).sum() * m.sum()
            print(f'  angular power of d{nm} at r 4-10 (l=0..4):', ' '.join(f'{x:.3f}' for x in pw / pw.sum()))

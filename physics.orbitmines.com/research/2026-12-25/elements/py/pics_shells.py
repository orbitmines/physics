"""Predicted against actual, counted look: each atom's shells as rings - psi = r sqrt(rho(r)), so the count goes as the
radial density D(r) = 4 pi r^2 rho(r). One scale for every atom (R bohr either side), so the sizes compare.
Top row: Hartree-Fock (Koga, the actual). Bottom row: Thomas-Fermi-Latter (Z the only input)."""
import json, os, numpy as np
from PIL import Image
from counted import counted, radial_plane
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived'); PICS = os.path.join(D, '..', 'pics')
ATOMS = [1, 2, 3, 6, 10, 11, 18, 26]
R = 7.0; PX = 240; GAP = 6
def psi_of(r, Dr): return np.sqrt(np.maximum(Dr, 0) / (4 * np.pi)) * 1.0   # r sqrt(rho) = sqrt(D / 4 pi)
if __name__ == '__main__':
    hf = json.load(open(os.path.join(D, 'hf_density.json'))); tf = json.load(open(os.path.join(D, 'tfl_density.json')))
    W = len(ATOMS) * PX + (len(ATOMS) - 1) * GAP; img = np.zeros((2 * PX + GAP, W, 3), np.uint8)
    for k, Z in enumerate(ATOMS):
        for row, src in enumerate([hf, tf]):
            d = src[str(Z)]; r = np.array(d['r']); Dr = np.array(d['D'])
            im = counted(radial_plane(r, psi_of(r, Dr), R), px=PX, seed=100 + Z)
            img[row * (PX + GAP):row * (PX + GAP) + PX, k * (PX + GAP):k * (PX + GAP) + PX] = im
    Image.fromarray(img).save(os.path.join(PICS, 'shells_hf_vs_tfl.jpg'), quality=88)
    print('wrote', os.path.join(PICS, 'shells_hf_vs_tfl.png'), img.shape)

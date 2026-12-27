"""Like pics_shells.py, with the cloud's own self-consistent field (c/ks.c, Z the only input) as the bottom row:
top Hartree-Fock (Koga, the actual), bottom the Kohn-Sham-Slater atom, at NIST's ground configurations."""
import json, os, numpy as np
from PIL import Image
from counted import counted, radial_plane
from ks import run
from data import neutral_configs
from pics_shells import ATOMS, R, PX, GAP, psi_of, D, PICS
if __name__ == '__main__':
    hf = json.load(open(os.path.join(D, 'hf_density.json'))); cf = neutral_configs(); ks = {}
    for Z in ATOMS:
        d = np.array(run(Z, cf[Z][1], dens=True)['d']); ks[str(Z)] = dict(r=d[:, 0].tolist(), D=d[:, 1].tolist())
    json.dump(ks, open(os.path.join(D, 'ks_density.json'), 'w'))
    W = len(ATOMS) * PX + (len(ATOMS) - 1) * GAP; img = np.zeros((2 * PX + GAP, W, 3), np.uint8)
    for k, Z in enumerate(ATOMS):
        for row, src in enumerate([hf, ks]):
            d = src[str(Z)]; r = np.array(d['r']); Dr = np.array(d['D'])
            img[row * (PX + GAP):row * (PX + GAP) + PX, k * (PX + GAP):k * (PX + GAP) + PX] = counted(radial_plane(r, psi_of(r, Dr), R), px=PX, seed=100 + Z)
    Image.fromarray(img).save(os.path.join(PICS, 'shells_hf_vs_ks.jpg'), quality=88); print('wrote shells_hf_vs_ks.jpg')

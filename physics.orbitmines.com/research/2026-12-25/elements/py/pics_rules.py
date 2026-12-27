"""What the rules make of an atom, counted look. Columns: H, Li, Ne, Ar (Z = 1, 3, 10, 18).
Row 1: the actual shells (Hartree-Fock, psi = sqrt(D(r)/4 pi), 4 bohr either side).
Row 2: the rules, 4 ticks after the electrons were lit (net polarity minus the unlit twin, the y = 0 plane).
Row 3: the rules at tick 40, when the field has settled. Each frame scaled to its own maximum (the counted look)."""
import json, os, numpy as np
from PIL import Image
from counted import counted, splat, radial_plane
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived'); PICS = os.path.join(D, '..', 'pics')
SCR = '/home/fadi/Desktop/orbitmines/scratch-elements-pics/planes/'
ATOMS = [1, 3, 10, 18]; PX = 200; GAP = 6
def psi_hf(Z, R=4.):
    d = json.load(open(os.path.join(D, 'hf_density.json')))[str(Z)]; r = np.array(d['r']); return radial_plane(r, np.sqrt(np.array(d['D']) / (4 * np.pi)), R)
if __name__ == '__main__':
    img = np.zeros((3 * PX + 2 * GAP, len(ATOMS) * PX + (len(ATOMS) - 1) * GAP, 3), np.uint8)
    for k, Z in enumerate(ATOMS):
        p = json.load(open(SCR + f'plane_b1_S3_bounce_q1_Z{Z}.json')); at = np.array(p['at']); R = np.abs(at).max()
        frames = [psi_hf(Z)] + [splat(at, np.array(p['ticks'][str(t)]), R) for t in (10, 40)]
        for row, psi in enumerate(frames):
            im = counted(psi, px=PX, seed=300 + Z + row)
            if im is not None: img[row * (PX + GAP):row * (PX + GAP) + PX, k * (PX + GAP):k * (PX + GAP) + PX] = im
    Image.fromarray(img).save(os.path.join(PICS, 'rules_vs_actual.jpg'), quality=88); print('ok')

"""What the dynamics itself makes costly on the nucleus space (§12): per gluing, the 'held' cost V (-log of what a point holds
at t 40 against t 5, pooled over the coin starts, both sheets averaged), drawn on the 600-cell seen side-on about the axis the
data picks (vertical), in the counted look. Bright = costly (holds least). One panel per gluing, bounce landing."""
import json, os, numpy as np
from PIL import Image
from counted import counted, splat, G
import modes as M
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, '..', 'pics')
res = json.load(open(os.path.join(M.D, 'modes.json'))); X = M.X; R = 5.
_g = (np.arange(G) + .5) * 2 * R / G - R; _X, _Z = np.meshgrid(_g, -_g); MASK = np.clip((4.6 - np.hypot(_X, _Z)) / .6, 0, 1)
panels = []
for land in ('bounce', 'merge'):
    row = []
    for g in ('radial7', 'rot1', 'rot2', 'shuffle1', 'shell1'):
        tag = f'm_{g}_{land}'
        if tag not in res: continue
        runs = M.load(tag + '_*.json'); V = M.held(runs); v = (V[:M.n] + V[M.n:]) / 2
        u = np.array(res[tag]['held']['axis']); z = X @ u; perp = X - np.outer(z, u)
        # horizontal: the perpendicular part's first principal direction
        e = np.linalg.svd(perp, full_matrices=False)[2][0]; x = perp @ e
        c = np.clip((v - v.min()) / max(np.ptp(v), 1e-9), 0, 1)
        row.append(counted((splat(np.stack([x, z], 1) * 4, c, R, step=.55) ** 4) * MASK, px=240, seed=11))   # count goes as c^2: the contrast shows
    if row: panels.append(np.concatenate([np.pad(r, ((4, 4), (4, 4), (0, 0))) for r in row], 1))
img = np.concatenate(panels, 0); Image.fromarray(img).save(os.path.join(P, 'modes_cost_by_gluing.jpg'), quality=88); print(img.shape)

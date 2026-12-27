"""§21 film: what hand-back builds on an unlit twin nucleus (rays, nothing lit, hyd main16). Sheet 0 of the twin 600-cell seen
side-on (x against w), each point drawn by the + on its own ways beyond the sheet's mean (the pattern, not the even fill), counted look, mean over 8 world seeds; every tick from the
first that has a picture, no blank frames. Strip: t 10, 40, 120."""
import json, os, subprocess, numpy as np
from PIL import Image
from counted import counted, splat, G
import modes3 as m
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, '..', 'pics')
X = np.array(json.load(open(os.path.join(m.D, 's3.json')))['X']); at = np.stack([X[:, 0], X[:, 3]], 1) * 4; R = 5.
_g = (np.arange(G) + .5) * 2 * R / G - R; _X, _Z = np.meshgrid(_g, -_g); MASK = np.clip((4.6 - np.hypot(_X, _Z)) / .6, 0, 1)
runs = m.load('hF_tw1_radial'); V = np.mean([v for _, v in runs], 0)[:, :120]
def frame(t, seed):
    v = np.maximum(0, V[t - 1] - V[t - 1].mean())   # what is built beyond the even fill: the pattern it fills
    if not v.max() > 1e-9: return None
    c = splat(at, v / v.max(), R, step=.55)
    return counted((c ** 4) * MASK, px=320, seed=seed)   # count goes as c^2, so the pattern shows
out = '/home/fadi/Desktop/orbitmines/scratch-elements-pics/fill_film'; os.makedirs(out, exist_ok=True); k = 0
for t in range(1, len(V) + 1):
    im = frame(t, 900 + t)
    if im is None: continue
    Image.fromarray(im).save(f'{out}/f{k:04d}.png'); k += 1
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '10', '-i', f'{out}/f%04d.png', '-c:v', 'libvpx-vp9', '-b:v', '600k', '-pix_fmt', 'yuv420p', os.path.join(P, 'fill_handback_twin.webm')], check=True)
Image.fromarray(np.concatenate([frame(t, 900 + t) for t in (10, 40, 120)], 1)).save(os.path.join(P, 'fill_handback_twin_strip.jpg'), quality=88); print('frames', k)

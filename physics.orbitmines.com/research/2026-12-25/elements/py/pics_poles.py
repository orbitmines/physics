"""The pole cost as the rules make it: the nucleus space (one 600-cell sheet, every point lit + one way in four, no electron)
seen side-on, its axis w upright (poles top and bottom, equator across the middle), each point drawn by the share of its +
it has lost since it was lit (the deficit),
in the counted look. Every tick from the first that has a picture; a strip of three ticks."""
import json, os, sys, subprocess, numpy as np
from PIL import Image
from counted import counted, splat
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'derived'); P = os.path.join(H, '..', 'pics')
tag = sys.argv[1] if len(sys.argv) > 1 else 'b4_S3x2_bounce_q1'
X = np.array(json.load(open(os.path.join(D, 's3.json')))['X']); d = json.load(open(os.path.join(D, f'dyn_{tag}.json'))); pv = d['perv']
at = np.stack([X[:, 0], X[:, 3]], 1) * 4; R = 5.
from counted import G
_g = (np.arange(G) + .5) * 2 * R / G - R; _X, _Z = np.meshgrid(_g, -_g); MASK = np.clip((4.6 - np.hypot(_X, _Z)) / .6, 0, 1)   # the sphere's side-on outline
V0 = np.maximum(1e-9, np.array([x[0] for x in pv[str(min(t for t in map(int, pv) if max(x[0] for x in pv[str(t)]) > 1e-9))]]))
def frame(t, seed):
    v = np.array([x[0] for x in pv[str(t)]])
    if not v.max() > 1e-9: return None
    lost = np.clip(1 - v / V0, 0, 1)            # what each point has lost of what it was lit with: the cost, drawn as the deficit
    if not lost.max() > 1e-9: return None
    psi = splat(at, lost, R, step=.55) * MASK
    return counted(psi, px=320, seed=seed)
out = f'/home/fadi/Desktop/orbitmines/scratch-elements-pics/poles_{tag}'; os.makedirs(out, exist_ok=True); k = 0
for t in sorted(int(x) for x in pv):
    im = frame(t, 2000 + t)
    if im is None: continue
    Image.fromarray(im).save(f'{out}/f{k:04d}.png'); k += 1
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '6', '-i', f'{out}/f%04d.png', '-c:v', 'libvpx-vp9', '-b:v', '600k', '-pix_fmt', 'yuv420p', os.path.join(P, f'poles_{tag}.webm')], check=True)
strip = np.concatenate([frame(t, 2000 + t) for t in (6, 20, 40)], 1)
Image.fromarray(strip).save(os.path.join(P, f'poles_{tag}_strip.jpg'), quality=88); print(tag, 'frames', k)

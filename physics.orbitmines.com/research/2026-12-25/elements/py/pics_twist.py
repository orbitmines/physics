"""§27 picture and film: the twisted (4π) sector on the rays. The 600-cell nucleus lit antisymmetric (SYMM=anti: + at a point, - at
its opposite), one coin start, seen side-on (x against w). Left: the + held at each point. Right: the + that the twisted reading
predicts there, i.e. the - held at the opposite point. While the twisted sector holds the two are the same picture; they stop being
the same within three ticks. Counted look, one scale per frame; film: every tick from the first with a picture; strip: t 4, 7, 20."""
import json, os, subprocess, numpy as np
from PIL import Image
from counted import splat, ramp, G
import modes3 as m
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, '..', 'pics')
X = np.array(json.load(open(os.path.join(m.D, 'cls12.json')))['X']); at = np.stack([X[:, 0], X[:, 3]], 1) * 4; R = 5.
anti = np.array([int(np.argmin(np.abs(X + X[v]).sum(1))) for v in range(len(X))])
_g = (np.arange(G) + .5) * 2 * R / G - R; _X, _Z = np.meshgrid(_g, -_g); MASK = np.clip((4.6 - np.hypot(_X, _Z)) / .6, 0, 1)
d = json.load(open('/home/fadi/Desktop/orbitmines/scratch-elements-pics/derived/modes/6s_anti_radial_1.json')); V = np.array([d['perv'][str(t)] for t in range(1, 41)], float)
def frame(t, seed):
    a, b = np.maximum(0, V[t - 1]), np.maximum(0, -V[t - 1][anti])
    if not max(a.max(), b.max()) > 1e-9: return None
    pa, pb = splat(at, a, R, step=.55) * MASK, splat(at, b, R, step=.55) * MASK; psi = np.concatenate([pa, np.zeros((G, 10)), pb], 1)
    lam = np.power(psi ** 2 / (psi ** 2).max(), .25) * 14; img = ramp(.95 * np.random.default_rng(seed).poisson(lam) / 14)
    return np.array(Image.fromarray(img.astype(np.uint8)).resize((650, 320), Image.BILINEAR))
out = '/home/fadi/Desktop/orbitmines/scratch-elements-pics/twist_film'; os.makedirs(out, exist_ok=True); k = 0
for f in os.listdir(out): os.remove(os.path.join(out, f))
for t in range(1, len(V) + 1):
    im = frame(t, 900 + t)
    if im is None: continue
    Image.fromarray(im).save(f'{out}/f{k:04d}.png'); k += 1
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '6', '-i', f'{out}/f%04d.png', '-c:v', 'libvpx-vp9', '-b:v', '700k', '-pix_fmt', 'yuv420p', os.path.join(P, 'twist_sector.webm')], check=True)
Image.fromarray(np.concatenate([frame(t, 900 + t) for t in (4, 7, 20)], 0)).save(os.path.join(P, 'twist_sector_strip.jpg'), quality=88); print('frames', k)

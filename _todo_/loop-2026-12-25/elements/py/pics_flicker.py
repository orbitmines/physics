"""§35 picture and film: the twin nucleus in its steady state under hand-back (one world, 9s_T_1, rays), first sheet seen side-on,
every tick from t 150 to 400. Left: the part of its + in the 600-cell's smoothest patterns (levels k = 1, 2, 3; the uniform level
taken off). Right: the part in its roughest patterns (the five levels at the bottom of the spectrum). Each panel on its own scale.
The smooth part drifts; the rough part flickers from tick to tick: the reading of §35 (smoother families fluctuate at lower
frequencies). Counted look; strip: t 200, 201, 202 (three ticks in a row)."""
import json, os, subprocess, numpy as np
from PIL import Image
from counted import splat, ramp, G
import modes3 as m, modes6 as m6
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, '..', 'pics')
A, X = m6.adj('cls12'); F = m6.fams(A); at = np.stack([X[:, 0], X[:, 3]], 1) * 4; R = 5.
smooth = np.hstack([B for _, B in F[1:4]]); rough = np.hstack([B for _, B in F[-5:]])
_g = (np.arange(G) + .5) * 2 * R / G - R; _X, _Z = np.meshgrid(_g, -_g); MASK = np.clip((4.6 - np.hypot(_X, _Z)) / .6, 0, 1)
d = json.load(open('/home/fadi/Desktop/orbitmines/scratch-elements-pics/derived/modes/9s_T_1.json')); V = np.array([d['perv'][str(t)] for t in range(1, 401)], float)[:, :120]
def panel(u, seed):
    p = splat(at, np.maximum(0, u), R, step=.55) * MASK
    if not p.max() > 0: return None
    lam = np.power(p ** 2 / (p ** 2).max(), .25) * 14; return ramp(.95 * np.random.default_rng(seed).poisson(lam) / 14)
def frame(t, seed):
    v = V[t - 1]; a = panel(smooth @ (smooth.T @ v), seed); b = panel(rough @ (rough.T @ v), seed + 7)
    if a is None or b is None: return None
    img = np.concatenate([a, np.zeros((G, 10, 3), a.dtype) if a.ndim == 3 else np.zeros((G, 10), a.dtype), b], 1)
    return np.array(Image.fromarray(img.astype(np.uint8)).resize((650, 320), Image.BILINEAR))
out = '/home/fadi/Desktop/orbitmines/scratch-elements-pics/flicker_film'; os.makedirs(out, exist_ok=True)
for f in os.listdir(out): os.remove(os.path.join(out, f))
k = 0
for t in range(150, 401):
    im = frame(t, 1300 + t)
    if im is None: continue
    Image.fromarray(im).save(f'{out}/f{k:04d}.png'); k += 1
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '8', '-i', f'{out}/f%04d.png', '-c:v', 'libvpx-vp9', '-b:v', '900k', '-pix_fmt', 'yuv420p', os.path.join(P, 'steady_smooth_vs_rough.webm')], check=True)
Image.fromarray(np.concatenate([frame(t, 1300 + t) for t in (200, 201, 202)], 0)).save(os.path.join(P, 'steady_smooth_vs_rough_strip.jpg'), quality=88); print('frames', k)

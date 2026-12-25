"""§24 picture and film: the two copies under the mirror gluing (rays), each copy's first sheet seen side-on (x against w), drawn by
the + it holds (lit minus unlit, mean over the 16 coin starts), copy A left and copy B right on ONE scale per frame, counted look.
A pair that stayed degenerate would look alike and fade alike. Film: every tick from the first with a picture; strip: t 6, 20, 40."""
import json, os, subprocess, numpy as np
from PIL import Image
from counted import splat, ramp, G
import modes3 as m
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, '..', 'pics')
X = np.array(json.load(open(os.path.join(m.D, 's3.json')))['X']); at = np.stack([X[:, 0], X[:, 3]], 1) * 4; R = 5.
_g = (np.arange(G) + .5) * 2 * R / G - R; _X, _Z = np.meshgrid(_g, -_g); MASK = np.clip((4.6 - np.hypot(_X, _Z)) / .6, 0, 1)
runs = m.load('c_mirror'); V = np.mean([v for _, v in runs], 0)
def frame(t, seed):
    a, b = np.maximum(0, V[t - 1, :120]), np.maximum(0, V[t - 1, 240:360])
    if not max(a.max(), b.max()) > 1e-9: return None
    pa, pb = splat(at, a, R, step=.55) * MASK, splat(at, b, R, step=.55) * MASK; psi = np.concatenate([pa, np.zeros((G, 10)), pb], 1)
    lam = np.power(psi ** 2 / (psi ** 2).max(), .25) * 14; img = ramp(.95 * np.random.default_rng(seed).poisson(lam) / 14)
    return np.array(Image.fromarray(img.astype(np.uint8)).resize((650, 320), Image.BILINEAR))
out = '/home/fadi/Desktop/orbitmines/scratch-elements-pics/copies_film'; os.makedirs(out, exist_ok=True); k = 0
for t in range(1, len(V) + 1):
    im = frame(t, 700 + t)
    if im is None: continue
    Image.fromarray(im).save(f'{out}/f{k:04d}.png'); k += 1
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '6', '-i', f'{out}/f%04d.png', '-c:v', 'libvpx-vp9', '-b:v', '700k', '-pix_fmt', 'yuv420p', os.path.join(P, 'copies_mirror.webm')], check=True)
Image.fromarray(np.concatenate([frame(t, 700 + t) for t in (6, 20, 40)], 0)).save(os.path.join(P, 'copies_mirror_strip.jpg'), quality=88); print('frames', k)

"""§32 picture and film: one 600-cell sheet (cls12) filling from empty under hand-back, on the rays, mean over the 16 world seeds
(8g_O_radial), the sheet seen side-on (x against w). The uniform family (the same at every point, the most filled) is taken off. Left: the + above the
mean at each point. Right: the same at its
opposite point, drawn in this point's place. The two are the same picture from the first tick on: what the rays fill is even under
x -> -x, so the odd blocks (2, 2', 4', 6) stay nearly empty (odd share of the mean 0.016; per seed 0.15), and the periods' second and third blocks are odd. Counted look, one scale per
frame; film: every tick from the first with a picture; strip: t 10, 40, 120."""
import json, os, glob, subprocess, numpy as np
from PIL import Image
from counted import splat, ramp, G
import modes3 as m
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, '..', 'pics')
X = np.array(json.load(open(os.path.join(m.D, 'cls12.json')))['X']); at = np.stack([X[:, 0], X[:, 3]], 1) * 4; R = 5.
anti = np.array([int(np.argmin(np.abs(X + X[v]).sum(1))) for v in range(len(X))])
_g = (np.arange(G) + .5) * 2 * R / G - R; _X, _Z = np.meshgrid(_g, -_g); MASK = np.clip((4.6 - np.hypot(_X, _Z)) / .6, 0, 1)
fs = glob.glob('/home/fadi/Desktop/orbitmines/scratch-elements-pics/derived/modes/8g_O_radial_*.json')
V = np.mean([[json.load(open(f))['perv'][str(t)] for t in range(1, 121)] for f in fs], 0)
def frame(t, seed):
    u = V[t - 1] - V[t - 1].mean(); a, b = np.maximum(0, u), np.maximum(0, u[anti])   # the uniform family taken off: it is even and fills most
    if not max(a.max(), b.max()) > 1e-9: return None
    pa, pb = splat(at, a, R, step=.55) * MASK, splat(at, b, R, step=.55) * MASK; psi = np.concatenate([pa, np.zeros((G, 10)), pb], 1)
    lam = np.power(psi ** 2 / (psi ** 2).max(), .25) * 14; img = ramp(.95 * np.random.default_rng(seed).poisson(lam) / 14)
    return np.array(Image.fromarray(img.astype(np.uint8)).resize((650, 320), Image.BILINEAR))
out = '/home/fadi/Desktop/orbitmines/scratch-elements-pics/fillpar_film'; os.makedirs(out, exist_ok=True)
for f in os.listdir(out): os.remove(os.path.join(out, f))
k = 0
for t in range(1, 121):
    im = frame(t, 1100 + t)
    if im is None: continue
    Image.fromarray(im).save(f'{out}/f{k:04d}.png'); k += 1
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '10', '-i', f'{out}/f%04d.png', '-c:v', 'libvpx-vp9', '-b:v', '700k', '-pix_fmt', 'yuv420p', os.path.join(P, 'fill_sheet_parity.webm')], check=True)
Image.fromarray(np.concatenate([frame(t, 1100 + t) for t in (10, 40, 120)], 0)).save(os.path.join(P, 'fill_sheet_parity_strip.jpg'), quality=88)
print('frames', k, 'first tick with a picture', next(t for t in range(1, 121) if V[t - 1].max() > 1e-9))

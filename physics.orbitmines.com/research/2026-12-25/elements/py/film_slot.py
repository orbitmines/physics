"""§17 film: a slot per charge (SLOT=charge). Two electron shells (charge +1 inside, and +1 (left) or -1 (right) outside) lit at
the same tick; their rays cross. Drawn: the - polarity the opposite-charge run keeps beyond the
same-charge run, on the middle plane, counted look: the room the second slot gives. Every tick from the first with
a picture; no blank frames. Also a strip of three ticks."""
import json, os, subprocess, numpy as np
from PIL import Image
from counted import splat, ramp
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, '..', 'pics'); S = '/home/fadi/Desktop/orbitmines/scratch-elements-pics/'
a = json.load(open(S + 'planes/plane_s7f_charge_same.json')); b = json.load(open(S + 'planes/plane_s7f_charge_opp.json'))
at = np.array(a['at']); R = np.abs(at).max()
def frame(t, seed):
    # what the opposite-charge run keeps of - beyond the same-charge run: the second slot, drawn where it is
    psi = splat(at, np.maximum(0, np.array(a['ticks'][str(t)]) - np.array(b['ticks'][str(t)])), R); most = (psi ** 2).max()
    if not most > 1e-12: return None
    lam = np.power(psi ** 2 / most, .25) * 14; img = ramp(.95 * np.random.default_rng(seed).poisson(lam) / 14)
    return np.array(Image.fromarray(img.astype(np.uint8)).resize((320, 320), Image.BILINEAR))
out = S + 'slot_film'; os.makedirs(out, exist_ok=True); k = 0; ticks = []
for t in sorted(int(x) for x in a['ticks']):
    im = frame(t, 500 + t)
    if im is None: continue
    Image.fromarray(im).save(f'{out}/f{k:04d}.png'); k += 1; ticks.append(t)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '4', '-i', f'{out}/f%04d.png', '-c:v', 'libvpx-vp9', '-b:v', '800k', '-pix_fmt', 'yuv420p', os.path.join(P, 'slot_same_vs_opposite.webm')], check=True)
Image.fromarray(np.concatenate([frame(t, 500 + t) for t in (8, 10, 12)], 1)).save(os.path.join(P, 'slot_same_vs_opposite_strip.jpg'), quality=88)
print('frames', k, 'ticks', ticks[0], '..', ticks[-1])

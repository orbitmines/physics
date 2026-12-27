# The two-mouth nucleus (why.md §22.4 T1, §23.3): the closed-way + on the y = 0 plane, in the counted white-blue look, every tick.
# One scale for the whole film (the largest |+| over all ticks), so a mouth that dims looks dimmer. Frames go to the scratch pics folder.
import json, sys, os, numpy as np
from PIL import Image
sys.argv = ['counted', 'x', '1', '/dev/null']
exec(open('/tmp/claude-1000/s/682900924797/scratchpad/hyd/py/counted.py').read().split("tag,ticks,out=sys.argv")[0])
d = json.load(open('/tmp/claude-1000/s/682900924797/scratchpad/hyd/plane_Wfilm.json')); at = np.array(d['at']); R = np.abs(at).max()
T = sorted(int(t) for t in d['ticks']); out = '/home/fadi/Desktop/orbitmines/scratch-hyd-pics/worm/'; os.makedirs(out, exist_ok=True)
psis = {t: plane(at, np.maximum(0, np.array(d['ticks'][str(t)], float)), R) for t in T}
most = max((p ** 2).max() for p in psis.values())
def look(psi, seed):
    rng = np.random.default_rng(seed); lam = np.power(np.maximum(0, psi ** 2) / most, .5) * 14   # .5, not counted.py's .25: a mouth's content in proportion, so its dimming shows
    img = ramp(.95 * rng.poisson(lam) / 14); return np.array(Image.fromarray(img.astype(np.uint8)).resize((PX, PX), Image.BILINEAR))
n = 0
for t in T:
    im = look(psis[t], 12345 + t)
    assert im.max() > 30, f'blank frame at t{t}'
    Image.fromarray(im).save(f'{out}f{n:03d}.png'); n += 1
strip = np.concatenate([np.array(Image.open(f'{out}f{T.index(t):03d}.png')) for t in (20, 27, 45)], 1)
Image.fromarray(strip).save('/tmp/claude-1000/s/682900924797/scratchpad/hyd/pics/worm_two_mouths_strip.png')
print('frames', n, 'ticks', T[0], '-', T[-1])

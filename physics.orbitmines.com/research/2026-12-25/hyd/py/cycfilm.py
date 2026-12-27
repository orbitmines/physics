# The 600-cell nucleus's whole sub-cycles (why.md §25-26), one ray run (darkc, cut, electrons t24, t60, t100), every tick.
# Each link of the nucleus drawn as a line in the 600-cell's Coxeter plane, in the counted white-blue look: a link of a whole
# sub-cycle at full count, any other link by how many of its two ends hold +, a quarter as bright. No text.
import json, sys, os, numpy as np
from PIL import Image
VARIANT = sys.argv[1] if len(sys.argv) > 1 else 'a'
sys.argv = ['counted', 'x', '1', '/dev/null']
exec(open('/tmp/claude-1000/s/682900924797/scratchpad/hyd/py/counted.py').read().split("tag,ticks,out=sys.argv")[0])
r0 = json.load(open('/tmp/claude-1000/s/682900924797/scratchpad/hyd/rsnap_Film26.json'))[0]
x4 = np.array(r0['x4'], float); nl = len(x4); nx = r0['lnext']
seen, cyc = set(), []
for i in range(nl):
    if i in seen: continue
    c = [i]; cur, sd = i, 0
    while True:
        for _ in range(2):
            j, js = nx[cur][sd]; cur, sd = j, 1 - js
        if cur == i or len(c) > 60: break
        c.append(cur)
    cyc.append(c); seen.update(c)
V = np.unique(x4.reshape(-1, 4).round(6), axis=0)
# the Coxeter plane: of many planes, the one whose 120 vertices fall on 4 rings of 30 most exactly
rng = np.random.default_rng(1); best = None
for k in range(20000):
    q, _ = np.linalg.qr(rng.normal(size=(4, 2))); r = np.sort(np.hypot(*(V @ q).T)); sc = sum(np.var(r[i * 30:(i + 1) * 30]) for i in range(4))
    if best is None or sc < best[0]: best = (sc, q)
for it in range(3000):  # polish
    q2, _ = np.linalg.qr(best[1] + rng.normal(scale=.02, size=(4, 2))); r = np.sort(np.hypot(*(V @ q2).T)); sc = sum(np.var(r[i * 30:(i + 1) * 30]) for i in range(4))
    if sc < best[0]: best = (sc, q2)
Q = best[1]; print('ring fit', best[0])
P2 = x4 @ Q; R = np.abs(P2).max() * 1.08
variant = VARIANT
out = f'/home/fadi/Desktop/orbitmines/scratch-hyd-pics/cycles_{variant}/'; os.makedirs(out, exist_ok=True)
G2 = 200 if variant == 'c' else 300; seg = np.linspace(0, 1, 40)
def frame(t):
    st = r0['pairlog2'][str(t)]; plus = np.array([(a > 6) + (b > 6) for a, b in st], float)
    whole = np.zeros(nl, bool)
    for c in cyc:
        if all(st[i][0] > 6 and st[i][1] > 6 for i in c): whole[c] = True
    val = np.where(whole, 1.0, 0 if variant in 'bc' else .2 * plus / 2)
    acc = np.zeros((G2, G2))
    for i in range(nl):
        if val[i] <= 0: continue
        p = P2[i, 0][None] + (P2[i, 1] - P2[i, 0])[None] * seg[:, None]
        gx = ((p[:, 0] + R) / (2 * R) * G2).astype(int).clip(0, G2 - 1); gy = ((R - p[:, 1]) / (2 * R) * G2).astype(int).clip(0, G2 - 1)
        np.add.at(acc, (gy, gx), val[i])
    lam = acc / (1.0 if variant == 'c' else 1.5) * 14
    img = ramp(.95 * np.random.default_rng(777 + t).poisson(lam) / 14)
    return np.array(Image.fromarray(img.astype(np.uint8)).resize((PX, PX), Image.NEAREST)), whole.sum()
T = sorted(int(t) for t in r0['pairlog2'])
n = 0; counts = []
for t in T:
    im, w = frame(t); assert im.max() > 30, f'blank frame at t{t}'; counts.append(int(w))
    Image.fromarray(im).save(f'{out}f{n:03d}.png'); n += 1
pick = [T.index(t) for t in (22, 50, 90, 118)]
strip = np.concatenate([np.array(Image.open(f'{out}f{k:03d}.png')) for k in pick], 1)
Image.fromarray(strip).save(f'/tmp/claude-1000/s/682900924797/scratchpad/hyd/pics/cycles_{variant}_strip.png')
print('frames', n, 'ticks', T[0], '-', T[-1], 'whole links at the strip ticks', [counts[k] for k in pick], 'sub-cycles', len(cyc))

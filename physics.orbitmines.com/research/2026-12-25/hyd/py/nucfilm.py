# The 600-cell nucleus under − regions (why.md §27.3), one ray run, every tick. Three panels, no text:
#  left   the lattice's y = 0 plane round the nucleus: + rays counted white-blue, − rays counted warm (the incoming region);
#         the nucleus's own joined-way + faint white-blue in the middle
#  middle the nucleus's 720 links in the 600-cell's Coxeter plane: links of whole loops (sub-cycles) counted white-blue; a loop that
#         broke drawn warm, fading over 6 ticks; other links faint by their + ends
#  right  each of the 144 loops one mark, 6 rows = the 6 Hopf fibrations, 24 marks a row (12 great decagons, their two loops side by
#         side): whole white-blue, just broken warm and fading, broken long since a dim mark
# usage: nucfilm.py TAG T0 T1 STRIPTICKS(comma) [strip-only]
import json, sys, os, numpy as np
from PIL import Image
args = sys.argv[1:]; TAG, T0, T1, ST = args[0], int(args[1]), int(args[2]), [int(x) for x in args[3].split(',')]; ONLY = len(args) > 4
sys.argv = ['counted', 'x', '1', '/dev/null']
exec(open('/tmp/claude-1000/s/682900924797/scratchpad/hyd/py/counted.py').read().split("tag,ticks,out=sys.argv")[0])
sys.path.insert(0, '/tmp/claude-1000/s/682900924797/scratchpad/hyd/py'); from subs import cycles
H = '/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
r0 = json.load(open(f'{H}rsnap_{TAG}.json'))[0]; pl = json.load(open(f'{H}plane_{TAG}.json'))
x4 = np.array(r0['x4'], float); nl = len(x4); cyc = cycles(r0); NC = len(cyc)
WARM = np.array([[8, 9, 13], [70, 30, 14], [170, 80, 30], [240, 150, 70], [255, 225, 170]], float)
def wramp(t):
    x = np.clip(t, 0, .999) * (len(WARM) - 1); i = np.floor(x).astype(int); q = (x - i)[..., None]; return WARM[i] + (WARM[i + 1] - WARM[i]) * q
# Coxeter plane (as cycfilm.py)
V = np.unique(x4.reshape(-1, 4).round(6), axis=0); rng = np.random.default_rng(1); best = None
def score(q): r = np.sort(np.hypot(*(V @ q).T)); return sum(np.var(r[i * 30:(i + 1) * 30]) for i in range(4))
for k in range(6000):
    q, _ = np.linalg.qr(rng.normal(size=(4, 2))); sc = score(q)
    if best is None or sc < best[0]: best = (sc, q)
for it in range(2000):
    q2, _ = np.linalg.qr(best[1] + rng.normal(scale=.02, size=(4, 2))); sc = score(q2)
    if sc < best[0]: best = (sc, q2)
P2 = x4 @ best[1]; RR = np.abs(P2).max() * 1.08
# Hopf: each loop's plane; left self-dual part = its fibration, right part orders the decagons in it
fib, ordk = [], []
for c in cyc:
    Vc = x4[c].reshape(-1, 4); _, _, vt = np.linalg.svd(Vc); a, b = vt[0], vt[1]; B = np.outer(a, b) - np.outer(b, a)
    sd = np.array([B[0, 1] + B[2, 3], B[0, 2] + B[3, 1], B[0, 3] + B[1, 2]]); ad = np.array([B[0, 1] - B[2, 3], B[0, 2] - B[3, 1], B[0, 3] - B[1, 2]])
    sd /= np.linalg.norm(sd); ad /= np.linalg.norm(ad)
    if sd[np.argmax(abs(sd))] < 0: sd = -sd
    if ad[np.argmax(abs(ad))] < 0: ad = -ad
    fib.append(tuple(np.round(sd, 3))); ordk.append((np.arctan2(ad[1], ad[0]), ad[2], tuple(np.round(Vc[0], 3))))
F = sorted(set(fib)); slot = {}
for fi, f in enumerate(F):
    mem = sorted([k for k in range(NC) if fib[k] == f], key=lambda k: (round(ordk[k][0], 3), round(ordk[k][1], 3), ordk[k][2]))
    for j, k in enumerate(mem): slot[k] = (fi, j)
T = list(range(T0, T1 + 1)); S = 240  # simulation grid per panel, drawn at 720
def whole_at(t):
    st = r0['pairlog2'][str(t)]; return np.array([all(st[i][0] > 6 and st[i][1] > 6 for i in c) for c in cyc]), st
broke = np.full(NC, -999); formed = np.full(NC, -999)
prev = whole_at(T0)[0]
seg = np.linspace(0, 1, 32)
def splat(acc, x, y, v, sig):
    r = int(3 * sig) + 1; gx, gy = int(x), int(y)
    ys, xs = np.mgrid[max(0, gy - r):min(S, gy + r + 1), max(0, gx - r):min(S, gx + r + 1)]
    acc[ys, xs] += v * np.exp(-((xs - x) ** 2 + (ys - y) ** 2) / (2 * sig * sig))
at = np.array(pl['at'], float); AR = np.abs(at).max() + .3
CLOUD = os.environ.get('CLOUD') == '1'
if CLOUD:  # the cloud: net − at each plane point (− minus + on its lattice ways), a 10-tick running mean, less its mean before the first hit
    tk = sorted(int(x) for x in pl['lat']); net = {t: np.array([v[1] - v[0] for v in pl['lat'][str(t)]], float) for t in tk}
    base = np.mean([net[t] for t in tk if 12 <= t <= 23], 0); run = {t: np.mean([net[u] for u in range(max(tk[0], t - 9), t + 1)], 0) - base for t in tk}
    CMAX = np.percentile(np.concatenate([np.clip(run[t], 0, None) for t in tk if T0 <= t <= T1]), 99.5)
def frame(t, k):
    global prev
    wh, st = whole_at(t)
    newly = prev & ~wh; broke[newly] = t; formed[~prev & wh] = t; prev = wh
    age = t - broke; fresh = np.clip(1 - age / 6, 0, 1) * (~wh); born = np.clip(1 - (t - formed) / 8, 0, 1) * wh * (t > T0 + 1)
    rg = np.random.default_rng(1000 + t)
    # left: lattice plane
    blue = np.zeros((S, S)); warm = np.zeros((S, S)); lat = pl['lat'][str(t)]; jo = pl['ticks'][str(t)]
    sg = .13 / AR * S
    for (x, z), abc, j in zip(at, lat, jo):
        a, b, c, d = (abc + [0, 0])[:4]
        px, py = (x + AR) / (2 * AR) * S, (AR - z) / (2 * AR) * S
        if a + b: splat(blue, px, py, .25 * (a + b) / 24, sg)
        if c: splat(warm, px, py, c / 12, sg)
        if d: splat(blue, px, py, d / 60, sg)
        if j > 0: splat(blue, px, py, .5 * j / 24, sg)
    L = np.maximum(ramp(.95 * rg.poisson(blue * 14 / .9) / 14), wramp(.95 * rg.poisson(warm * 14 / .9) / 14))
    if CLOUD:
        blue = np.zeros((S, S)); warm = np.zeros((S, S))
        for (x, z), v, abc in zip(at, run[t], lat):
            px, py = (x + AR) / (2 * AR) * S, (AR - z) / (2 * AR) * S
            if v > 0: splat(blue, px, py, v / CMAX, 2.2 * sg)
            if abc[2]: splat(warm, px, py, .5 * abc[2] / 12, sg)
        L = np.maximum(ramp(.95 * rg.poisson(np.clip(blue, 0, 1.5) * 14 / .9) / 14), wramp(.95 * rg.poisson(warm * 14 / .9) / 14))
    # middle: links
    bl = np.zeros((S, S)); wa = np.zeros((S, S))
    lw = np.zeros(nl); lf = np.zeros(nl)
    for c, w, f in zip(cyc, wh, fresh):
        for i in c: lw[i] = 1.0 if w else 0; lf[i] = f
    plus = np.array([(a > 6) + (b > 6) for a, b in st], float)
    for i in range(nl):
        v = lw[i] if lw[i] else .25 * plus[i] / 2
        p = P2[i, 0][None] + (P2[i, 1] - P2[i, 0])[None] * seg[:, None]
        gx = ((p[:, 0] + RR) / (2 * RR) * S).astype(int).clip(0, S - 1); gy = ((RR - p[:, 1]) / (2 * RR) * S).astype(int).clip(0, S - 1)
        if v > 0: np.add.at(bl, (gy, gx), v)
        if lf[i] > 0: np.add.at(wa, (gy, gx), lf[i])
    M = np.maximum(ramp(.95 * rg.poisson(bl * 14 / 3.5) / 14), wramp(.95 * rg.poisson(wa * 14 / .5) / 14))
    # right: the 144 marks
    mb = np.zeros((S, S)); mw = np.zeros((S, S))
    for kk in range(NC):
        fi, j = slot[kk]; cx = (j + .5) / 24 * S; cy = (fi + .5) / 6 * S
        if wh[kk]: splat(mb, cx, cy, 1.0, 2.6 + 3.0 * born[kk])
        elif fresh[kk] > 0: splat(mw, cx, cy, fresh[kk], 2.6)
        else: splat(mb, cx, cy, .08, 2.6)
    R_ = np.maximum(ramp(.95 * rg.poisson(mb * 14 / .9) / 14), wramp(.95 * rg.poisson(mw * 14 / .9) / 14))
    up = lambda a: np.array(Image.fromarray(a.astype(np.uint8)).resize((720, 720), Image.NEAREST))
    return np.concatenate([up(L), up(M), up(R_)], 1), int(wh.sum())
out = f'/home/fadi/Desktop/orbitmines/scratch-hyd-pics/nuc_{TAG}{"_cloud" if CLOUD else ""}/'; os.makedirs(out, exist_ok=True)
frames = {}; counts = []
for n, t in enumerate(T):
    if ONLY and t not in ST and t + 1 not in ST and not any(s - 7 <= t <= s for s in ST): continue
    im, c = frame(t, n); counts.append((t, c)); assert im.max() > 30, f'blank frame t{t}'
    if t in ST: frames[t] = im
    if not ONLY: Image.fromarray(im).save(f'{out}f{n:03d}.png')
strip = np.concatenate([frames[t] for t in ST], 0)
Image.fromarray(strip).resize((strip.shape[1] // 2, strip.shape[0] // 2), Image.BILINEAR).save(f'{H}pics/nuc_{TAG}{"_cloud" if CLOUD else ""}_strip.png')
print('ticks', T0, T1, 'whole at strip ticks', [c for t, c in counts if t in ST])

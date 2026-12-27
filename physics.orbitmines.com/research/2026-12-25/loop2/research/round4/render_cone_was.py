# Two discs side by side: the flip's news on the z=0 plane. Left: rules as written (creation on); right: creation off.
# A thin ring marks how far a ray can have gone (1 step a tick). No text.
import json, numpy as np, os, subprocess
from PIL import Image, ImageDraw
d = json.load(open('/tmp/claude-1000/s/682900924797/scratchpad/r4/cone_planes_merged.json')); N = d['N']
BIG = os.path.expanduser('~/Desktop/orbitmines/scratch-loop2-pics/r4_cone_was'); os.makedirs(BIG, exist_ok=True)
OUT = '/home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/loop2/pics'
S = 360; cell = S // N
def panel(g, t):
    im = Image.new('RGB', (S, S), (8, 10, 22)); dr = ImageDraw.Draw(im)
    g = np.array(g).reshape(N, N)
    for y in range(N):
        for x in range(N):
            v = abs(g[y, x])
            if v < 1e-14: continue
            a = min(1, (np.log10(v) + 14) / 13)   # log brightness: the faint front shows as well as the bulk
            c = (int(255 * a), int(190 * a), int(90 * a))
            dr.rectangle([x * cell, y * cell, x * cell + cell - 1, y * cell + cell - 1], fill=c)
    cx = cy = (N // 2) * cell + cell / 2; r = t * cell
    if t > 0: dr.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(120, 140, 220), width=2)
    return im
frames = []
for t in range(len(d['out']['all'])):
    im = Image.new('RGB', (2 * S + 20, S), (8, 10, 22)); im.paste(panel(d['out']['all'][t], t), (0, 0)); im.paste(panel(d['out']['/2'][t], t), (S + 20, 0)); frames.append(im)
for i, im in enumerate(frames):
    for k in range(10): im.save(f'{BIG}/f{i * 10 + k:04d}.png')
strip = Image.new('RGB', ((2 * S + 20) // 3 * 4, (S // 3) * 1), (8, 10, 22))
for j, t in enumerate([1, 2, 3, 5]): strip.paste(frames[t].resize(((2 * S + 20) // 3, S // 3)), (j * (2 * S + 20) // 3, 0))
strip.save(f'{OUT}/r4_cone_was.png')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '10', '-i', f'{BIG}/f%04d.png', '-c:v', 'libvpx-vp9', '-b:v', '300k', '-pix_fmt', 'yuv420p', f'{OUT}/r4_cone_was.webm'], check=True)
print('ok', len(frames))

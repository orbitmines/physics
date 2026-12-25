"""A run of js/atom.mjs (DUMPALL=1) as a counted film: every tick from the first one that has a picture, no blank frames.
args: tag out.webm"""
import json, sys, os, subprocess, tempfile, numpy as np
from PIL import Image
from counted import counted, splat
tag, out = sys.argv[1], sys.argv[2]
p = json.load(open(f'/home/fadi/Desktop/orbitmines/scratch-elements-pics/planes/plane_{tag}.json')); at = np.array(p['at']); R = np.abs(at).max()
d = f'/home/fadi/Desktop/orbitmines/scratch-elements-pics/{tag}'; os.makedirs(d, exist_ok=True); k = 0; ticks = []
for t in sorted(int(x) for x in p['ticks']):
    psi = splat(at, np.array(p['ticks'][str(t)]), R)
    if not np.abs(psi).max() > 1e-9: continue   # before anything is lit there is no picture
    im = counted(psi, px=320, seed=1000 + t)
    if im is None: continue
    Image.fromarray(im).save(f'{d}/f{k:04d}.png'); k += 1; ticks.append(t)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '8', '-i', f'{d}/f%04d.png', '-c:v', 'libvpx-vp9', '-b:v', '1000k', '-pix_fmt', 'yuv420p', out], check=True)
print(tag, 'frames', k, 'ticks', ticks[0], '..', ticks[-1])

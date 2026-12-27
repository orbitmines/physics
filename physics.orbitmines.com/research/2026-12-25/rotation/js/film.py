# The dark vacuum (points with no ray on them) round a bright source and a dim held body, on the rays, every tick from the first.
# Variant a: the slab's dark points as they are each tick. Variant b: the same with a memory of up to 40 ticks, so where the dark
# vacuum keeps away shows. Source warm, test body a small warm dot; no text.
import numpy as np, sys, subprocess, os
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 28
raw = np.fromfile(src, dtype=np.uint8); T = (raw.size - N * N) // (3 * N * N)
fr = raw[:T * 3 * N * N].reshape(T, 3, N, N).astype(np.float32).sum(1) / 3; who = raw[T * 3 * N * N:].reshape(N, N)
S = 16; os.makedirs(out + '_a', exist_ok=True); os.makedirs(out + '_b', exist_ok=True)
bg = np.array([8, 9, 13], np.float32); dk = np.array([150, 200, 255], np.float32); warm = np.array([255, 190, 110], np.float32)
def pic(v, scale):
    img = np.repeat(np.repeat(v, S, 0), S, 1)
    im = Image.fromarray(np.uint8(np.clip(img * 255 * scale, 0, 255))).filter(ImageFilter.GaussianBlur(S * .6))
    a = np.asarray(im, np.float32)[..., None] / 255
    rgb = bg * (1 - a) + dk * a
    m = np.repeat(np.repeat((who > 0).astype(np.float32), S, 0), S, 1)
    mm = np.asarray(Image.fromarray(np.uint8(m * 255)).filter(ImageFilter.GaussianBlur(S * .3)), np.float32)[..., None] / 255
    rgb = rgb * (1 - mm) + warm * mm
    return Image.fromarray(np.uint8(np.clip(rgb, 0, 255)))
mem = np.zeros((N, N), np.float32); strip = []
for t in range(T):
    mem = fr[t] if t == 0 else mem + (fr[t] - mem) / min(t + 1, 40)
    a, b = pic(fr[t], 1.0), pic(mem, 30.0)
    a.save(f'{out}_a/{t:04d}.png'); b.save(f'{out}_b/{t:04d}.png')
    if t in (0, 4, 16, 60, T - 1): strip.append(b)
w, h = strip[0].size; s = Image.new('RGB', (w * len(strip) + 8 * (len(strip) - 1), h), tuple(int(x) for x in bg))
for i, im in enumerate(strip): s.paste(im, (i * (w + 8), 0))
s.save(sys.argv[4])
for v in 'ab': subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '24', '-i', f'{out}_{v}/%04d.png', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '32', '-pix_fmt', 'yuv420p', sys.argv[5].replace('.webm', f'_{v}.webm')], check=True)
print('frames', T)

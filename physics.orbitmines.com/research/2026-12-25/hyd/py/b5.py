"""B5 on the twin 600-cell + pole shape. (a) Moseley: what in the shape depends on Z. (b) Hund: single-twin against split-twin
fillings, if the twin is read as spin."""
import sys, numpy as np
sys.path.insert(0, '/home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/py')
from twin import twin, w2, A, n
d = .3; H = -twin(1.) + np.diag(d * w2); e, v = np.linalg.eigh(H)
print('(a) lowest levels', np.round(e[:6], 3), '- the 1s-2s gap', round(e[1] - e[0], 3), 'has no Z in it')
# the only Z the shape can take without a new rule: the nucleus's + content scales every link (H_Z = Z * H) - gaps go as Z
for Z in [3, 10, 20, 30]: print(f'   if links scale with Z: Z {Z}: gap {Z * (e[1] - e[0]):.1f}, gap/Z {(e[1] - e[0]):.3f}, gap/(Z-1)^2 {Z * (e[1] - e[0]) / (Z - 1) ** 2:.4f}')
# (b) the twin's two sheets: in the counting result they are different n (N = 2k + 1 + sheet), a 2.0 apart, not a spin pair.
H1 = -A + np.diag(d * w2[:n]); e1 = np.linalg.eigvalsh(H1)
print('(b) one sheet\'s p level (the 3 just above the lowest):', np.round(e1[1:4], 3))
print('    in the twin it becomes', np.round(e[2:5], 3), 'and', np.round(e[5:8], 3), '?')
# read the twin as spin instead: a sheet-localised p orbital costs the mean of its two sheet combinations
sym = e1[1:4] - 1; anti = e1[1:4] + 1
for k, name in [(2, 'p2'), (3, 'p3'), (4, 'p4')]:
    # single-twin: up to 3 in sheet-localised orbitals of one sheet (each at the mean), the rest in the other
    single = sum(((sym + anti) / 2)[:min(k, 3)]) + sum(((sym + anti) / 2)[:max(0, k - 3)])
    split = sum(np.sort(np.concatenate([sym, sym]))[:k])  # eigen-filling: the lower (sheet-symmetric) combination first, two to an orbital
    print(f'    {name}: single-twin {single:.3f}, split (eigen) {split:.3f}: single costs {single - split:+.3f}')

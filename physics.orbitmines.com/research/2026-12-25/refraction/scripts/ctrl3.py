# Follow the k=0 top mode continuously (largest overlap with the previous eigenvector), and test whether arg and |.| change go as k or k^2.
import numpy as np, model, sys
from model import U
def follow(p, t, v, ks):
    ev, V = np.linalg.eig(U(np.zeros(3), p, t)); i = np.argmax(abs(ev)); l0 = ev[i]; vec = V[:, i]; out = []
    gaps = sorted(abs(ev))[::-1][:3]
    for kk in sorted(set(list(np.linspace(0, max(ks), 81)[1:]) + ks)):
        ev, V = np.linalg.eig(U(kk*v, p, t)); j = np.argmax(abs(V.conj().T @ vec)); vec = V[:, j]
        if any(abs(kk - k) < 1e-9 for k in ks): out.append((kk, np.log(ev[j]/l0)))
    return l0, gaps, out
ks = [float(k) for k in sys.argv[2].split(',')]
for p, t in [c.split(':') for c in sys.argv[1].split(',')]:
    for name, v in [('x', np.array([1,0,0.])), ('diag', np.ones(3)/np.sqrt(3))]:
        l0, g, out = follow(p, t, v, ks)
        s = ' '.join(f'k{k:.3f}: a {-z.real/k**2:.3f} b {z.imag/k**2:+.3f}' for k, z in out)
        print(f'{p} {t} {name}: λ0 {abs(l0):.4f}∠{np.angle(l0):+.3f} (next {g[1]:.3f}) | {s}')

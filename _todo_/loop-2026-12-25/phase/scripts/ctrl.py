# lambda0 and the small-k dispersive/diffusive ratio |b|/a, from ln(lam(k)/lam(0)) = -(a + i b) k^2 at k .1 and .2 along x and the body diagonal
import numpy as np, model
from model import U
def top(k, p, t):
    ev = np.linalg.eigvals(U(k, p, t)); return ev[np.argmax(abs(ev))]
for p, t in [('XOR','-'),('P1','T0'),('P1','T1'),('P1','T2'),('P2a','T0'),('P2a','T1'),('P2a','T2'),('P3','T0'),('P3','T1'),('P3','T2')]:
    l0 = top(np.zeros(3), p, t); out = []
    for v in [np.array([1,0,0.]), np.ones(3)/np.sqrt(3)]:
        for kk in [.1, .2]:
            z = np.log(top(kk*v, p, t)/l0)/kk**2; out.append((-z.real, -z.imag))
    a = np.mean([o[0] for o in out]); b = np.mean([o[1] for o in out])
    print(f'rho {model.rho:.3f} {p:4s} {t}: |l0| {abs(l0):.4f} arg {np.angle(l0):+.3f}  a(diff) {a:+.3f} b(disp) {b:+.3f} |b|/a {abs(b)/a if a>1e-9 else float("inf"):.3f}  [spread x/diag a: {out[0][0]:.3f}/{out[2][0]:.3f}]')

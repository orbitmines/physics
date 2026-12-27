"""Z as the only input: the Thomas-Fermi atom (Thomas 1927, Fermi 1927) with Latter's tail (Latter 1955), and the
one-electron states in it. No fitted number: phi is universal, the scale is b = 0.88534 Z^(-1/3) bohr."""
import numpy as np
from scipy.integrate import solve_ivp
from scipy.linalg import eigh_tridiagonal
def _shoot(B, xmax=60.):
    f = lambda x, y: [y[1], max(y[0], 0) ** 1.5 / np.sqrt(x)]
    x0 = 1e-8; y0 = [1 + B * x0 + 4 / 3 * x0 ** 1.5, B + 2 * x0 ** .5]
    ev = lambda x, y: y[0] - 1e-9; ev.terminal = True
    up = lambda x, y: y[1]; up.terminal = True
    return solve_ivp(f, (x0, xmax), y0, method='DOP853', rtol=1e-13, atol=1e-15, events=[ev, up], dense_output=True)
def tf_phi():
    lo, hi = -1.60, -1.58   # lo crosses zero, hi turns up
    for _ in range(60):
        mid = (lo + hi) / 2; s = _shoot(mid)
        if s.t_events[0].size: lo = mid
        else: hi = mid
    s = _shoot((lo + hi) / 2)
    # trust it while phi still falls as it should; past where the two brackets part, Sommerfeld's x^-3 tail
    a, b = _shoot(lo), _shoot(hi)
    xs = np.geomspace(1e-6, 59, 4000)
    xc = xs[-1]
    for x in xs:
        if x > a.t[-1] or x > b.t[-1]: xc = x; break
        pa, pb = a.sol(x)[0], b.sol(x)[0]
        if abs(pa - pb) > 1e-4 * abs(pa + pb): xc = x; break
    pc = s.sol(xc)[0]
    def phi(x):
        x = np.asarray(x, float); out = np.empty_like(x)
        m = x < xc; out[m] = s.sol(np.maximum(x[m], 1e-8))[0]; out[~m] = pc * (xc / x[~m]) ** 3
        return out
    return phi, (lo + hi) / 2, xc
PHI, B0, XC = tf_phi()
def V(Z, r, ion=0):
    """-max(Z phi(r/b), ion + 1)/r: Thomas-Fermi inside, the ion's charge plus one outside (Latter)"""
    b = 0.88534 * Z ** (-1 / 3)
    return -np.maximum(Z * PHI(r / b), ion + 1) / r
def _numerov(g, h, nE):
    """outward Numerov for y'' = g y on a uniform x grid, many energies at once (g: [len(x), nE]); returns nodes, y"""
    n = g.shape[0]; g = np.minimum(g, 6 / h ** 2); f = 1 - h * h * g / 12; y = np.zeros((n, nE)); y[0] = 1e-30; y[1] = 1e-30 * np.exp(h * np.sqrt(np.maximum(g[0], 0)))
    nodes = np.zeros(nE, int)
    for i in range(1, n - 1):
        y[i + 1] = ((12 - 10 * f[i]) * y[i] - f[i - 1] * y[i - 1]) / f[i + 1]
        nodes += (np.sign(y[i + 1]) != np.sign(y[i])) & (y[i] != 0)
        big = np.abs(y[i + 1]) > 1e150
        if big.any(): y[:i + 2, big] *= 1e-150
    return nodes, y
def levels(Vr, r, x, l, k=8):
    """bound states of -1/2 P'' + (V + l(l+1)/2r^2) P = E P on r = e^x, P = r^(1/2) y, y'' = (2 r^2 (V - E) + (l+1/2)^2) y:
    the k-th is where the outward solution's node count steps from k to k+1 (bisection, every state at once)"""
    h = x[1] - x[0]; base = 2 * r ** 2 * Vr + (l + .5) ** 2
    lo = np.full(k, -0.5 * (-(Vr * r).min()) ** 2 * 1.05 - 1); hi = np.full(k, -1e-7)
    for _ in range(55):
        mid = (lo + hi) / 2; N, _ = _numerov(base[:, None] - 2 * r[:, None] ** 2 * mid[None, :], h, k)
        up = N > np.arange(k); hi = np.where(up, mid, hi); lo = np.where(up, lo, mid)
    E = (lo + hi) / 2
    out = []
    for i in range(k):
        if hi[i] >= -1e-6: break
        g = base - 2 * r ** 2 * E[i]
        turn = np.where(g < 0)[0]; t = turn[-1] if turn.size else len(r) // 2
        # integrate only as far into the forbidden side as e^-20, so the growing solution never swamps it
        kap = np.cumsum(np.sqrt(np.maximum(g[t:], 0))) * h; stop = min(len(r), t + int(np.searchsorted(kap, 20.)) + 1)
        _, y = _numerov(g[:stop, None], h, 1); P = np.zeros_like(r); P[:stop] = np.sqrt(r[:stop]) * y[:, 0]
        j = t + int(np.argmin(np.abs(P[t:stop]))) if stop > t + 2 else stop; P[j:] = 0
        P /= np.sqrt(np.trapezoid(P ** 2, r)); out.append((E[i], P))
    return out
def grid(Z, n=3000): x = np.linspace(np.log(1e-5 / Z), np.log(120.), n); return x, np.exp(x)
def states(Z, ion=0, lmax=3):
    x, r = grid(Z); Vr = V(Z, r, ion); out = []
    for l in range(lmax + 1):
        for k, (E, P) in enumerate(levels(Vr, r, x, l)):
            out.append(dict(n=k + l + 1, l=l, E=E, r_mean=float(np.trapezoid(P ** 2 * r, r)), r_peak=float(r[np.argmax(P ** 2)]), P=P))
    return r, sorted(out, key=lambda s: s['E'])
if __name__ == '__main__':
    print('B =', B0, 'x_c =', XC, 'phi(1) =', PHI(np.array([1.]))[0], '(Thomas-Fermi: B = -1.588071, phi(1) = 0.4240)')
    r, s = states(1); print('H:', [(t['n'], t['l'], round(t['E'], 4)) for t in s[:4]])
    r, s = states(18); print('Ar:', [(t['n'], 'spdf'[t['l']], round(t['E'], 3), round(t['r_mean'], 3)) for t in s[:7]])

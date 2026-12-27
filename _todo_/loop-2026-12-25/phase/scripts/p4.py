# P4: at a turn opportunity the ray goes on straight AND a child is lit on the turned way with the phase step f.
# Readings: 'bounce' = the opportunity is an alike meeting (/M.1's bounce): both rays go on, each lights a child back the way it came;
#           'trade'  = every /t move the ray would make lights a child on the way it would have gone (mean: K = I + f (1-rho) * off-diag
#                      moves), the ray itself stays; 'both'.
# dark: children only onto a dark way (x (1-rho) on the mean, the vacuum's way being dark), as /S.1 sends only onto dark ways.
import numpy as np, model
from model import W, ways, back, P, rho
def U(k, f, opp, Z, dark):
    ph = np.exp(-1j * ways @ k); r = rho; g = (1 - r) if dark else 1
    # meetings: phase-opposite partners annihilate (diff: R0 = +1 on the partner's lost path); same-phase: polarity rule ->
    # opposite polarity annihilate, alike = the turn opportunity. Z2: psi = +-1; Z4: quarter apart pass.
    if Z == 2: pa_opp, p_same, p_pass = .5, .5, 0
    else: pa_opp, p_same, p_pass = .25, .25, .5
    F = 1 - r + r * p_pass; R0 = r * pa_opp * 1  # -psi with psi = -1
    R0 += r * p_same * .5 * (-1)                  # same phase, opposite polarity: annihilate, -psi = -1
    Fm, R1, R2 = 0, 0, 0
    if opp in ('bounce', 'both'):
        # alike: both go on (diff: test goes forward; partner unchanged) and each lights a child back
        Fm = r * p_same * .5; R1 = r * p_same * .5 * f * g; R2 = r * p_same * .5 * f * g
    else:
        # as written: alike bounce (turn, phase f)
        R1 = r * p_same * .5 * f; R2 = r * p_same * .5 * f; R0 += r * p_same * .5 * (-1)
    M = np.diag((F + Fm) * ph + R2 * ph**2).astype(complex); M[back, np.arange(W)] += R1 / ph
    M[back, np.arange(W)] += R0  # partner's lost forward path lands at x on back(d): no shift
    Q = P.sum(2).T
    if opp in ('trade', 'both'):
        nm = (P * np.arange(P.shape[2])).sum(2).T          # mean moves from d to d' (children by where the moves end)
        nm = nm * (1 - np.eye(W))
        Kt = np.eye(W) + f * g * nm
    else: Kt = Q.astype(complex)                          # trades move it, no phase (T0)
    return Kt @ M
def run(f, opp, Z, dark):
    def top(k):
        ev = np.linalg.eigvals(U(k, f, opp, Z, dark)); return ev[np.argmax(abs(ev))]
    l0 = top(np.zeros(3)); zs = [np.log(top(kk * v) / l0) / kk**2 for v in [np.array([1, 0, 0.]), np.ones(3) / 3**.5] for kk in [.1, .2]]
    a = -np.mean([z.real for z in zs]); b = np.mean([z.imag for z in zs])
    # unsigned population growth: the same with f = 1, no annihilation credit (count every ray)
    print(f'P4 Z{Z} opp={opp:6s} dark={int(dark)}: lambda0 {abs(l0):.4f} arg {np.angle(l0):+.3f} | a {a:+.3f} b {b:+.3f} |b|/a {abs(b)/abs(a):.3f}')
for Z, f in [(2, -1), (4, 1j)]:
    for opp in ['bounce', 'trade', 'both']:
        for dark in [False, True]: run(f, opp, Z, dark)

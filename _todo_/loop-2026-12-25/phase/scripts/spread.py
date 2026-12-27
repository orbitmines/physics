import sys, json, numpy as np
from sim import Prop
L = int(sys.argv[1]) if len(sys.argv) > 1 else 52; TT = 30
grid = np.arange(L) - (L - 1) / 2; X, Y, Z = np.meshgrid(grid, grid, grid, indexing='ij')
res = {}
cases = [('XOR', '-'), ('P1', 'T0'), ('P1', 'T1'), ('P1', 'T2'), ('P2a', 'T0'), ('P2a', 'T1'), ('P2a', 'T2'), ('P2b', 'T0'), ('P2b', 'T1'), ('P2b', 'T2'), ('P3', 'T0'), ('P3', 'T1'), ('P3', 'T2')]
if len(sys.argv) > 2: cases = [c for c in cases if c[0] + c[1] in sys.argv[2].split(',')]
for proto, turn in cases:
    for s0 in [1, 2, 4]:
        p = Prop(proto, turn, (L, L, L)); cx = -L / 4
        p.A[6] = np.exp(-((X - cx) ** 2 + Y ** 2 + Z ** 2) / (2 * s0 ** 2)); p.A[7] = p.A[6]   # both +x ways of EVEN24
        rows = []
        for t in range(TT + 1):
            a = p.A.sum(0); q = abs(a) ** 2
            m0 = a.sum(); sq = q.sum()
            sig_a = ((a * (Y ** 2 + Z ** 2) / 2).sum() / m0 - ((a * Y).sum() / m0) ** 2 / 2 - ((a * Z).sum() / m0) ** 2 / 2) if abs(m0) > 0 else np.nan
            sig_q = (q * (Y ** 2 + Z ** 2) / 2).sum() / sq
            xc = (q * X).sum() / sq - cx
            rows.append([t, abs(m0), float(np.angle(m0)), float(sq), float(np.real(sig_a)), float(np.imag(sig_a)), float(sig_q), float(xc)])
            p.step()
        res[f'{proto} {turn} {s0}'] = rows
        r = np.array(rows); g = lambda c, a, b: (r[b, c] - r[a, c]) / (b - a)
        print(f'{proto:4s} {turn} s0 {s0}: |Σa| t5 {r[5,1]:.3g} t30 {r[30,1]:.3g} | σ⊥²(a) t0 {r[0,4]:.2f} rate 0-5 {g(4,0,5):.3f} 10-20 {g(4,10,20):.3f} 20-30 {g(4,20,30):.3f} | σ⊥²(|a|²) t0 {r[0,6]:.2f} rate 0-5 {g(6,0,5):.3f} 10-20 {g(6,10,20):.3f} 20-30 {g(6,20,30):.3f} | x̄ t30 {r[30,7]:.2f}', flush=True)
json.dump(res, open(f'spread_{L}.json', 'w'))

# Real-space runs of model.py's linear propagator (the mean label difference packet - twin, exact under the field's independence
# assumption). Open ends: what steps out is gone. `wall`: removed points, what steps onto them is gone.
import numpy as np
from model import W, ways, back, meet, K
def shift(a, v):
    out = np.zeros_like(a); src = []; dst = []
    for ax, c in enumerate(v):
        n = a.shape[ax]
        if c >= 0: src.append(slice(0, n - c)); dst.append(slice(c, n))
        else: src.append(slice(-c, n)); dst.append(slice(0, n + c))
    out[tuple(dst)] = a[tuple(src)]; return out
class Prop:
    def __init__(self, proto, turn, shape, wall=None, periodic=()):
        self.m = meet(proto); self.K = K(proto, turn); self.shape = shape; self.wall = wall; self.periodic = periodic
        self.A = np.zeros((W,) + tuple(shape), complex)
    def sh(self, a, v):
        if not self.periodic: return shift(a, v)
        # periodic along the listed axes, open along the rest
        out = a
        for ax, c in enumerate(v):
            if c == 0: continue
            if ax in self.periodic: out = np.roll(out, c, axis=ax)
            else: vv = [0, 0, 0]; vv[ax] = c; out = shift(out, vv)
        return out
    def step(self):
        m, A = self.m, self.A; N = np.zeros_like(A)
        for d in range(W):
            e = ways[d]
            N[d] += m['F'] * self.sh(A[d], e)
            if m['R2']: N[d] += m['R2'] * self.sh(A[d], 2 * e)
            if m['R1']: N[back[d]] += m['R1'] * self.sh(A[d], -e)
        if self.wall is not None: N[:, self.wall] = 0
        self.A = np.tensordot(self.K, N, axes=(1, 0))
        if self.wall is not None: self.A[:, self.wall] = 0

# The linear test-ray propagator of a phase label on G^XOR+XOR's settled vacuum (the field's one assumption: ways lit independently
# at rho). One tick = /M.1 meet, /c move, /t trade (per-ray pass statistics from trade.mjs). Readings:
#   proto: 'XOR' (no phase: control), 'P1', 'P2a' (phase opp -> annihilate; else as written), 'P2b' (annihilate only if both opp),
#          'P3' (Z4: two apart annihilate, quarter apart pass, same as written)
#   turn:  'T0' bounce only; 'T1' every trade move; 'T2' one turn per tick if the trade pass leaves it on another way
import json, numpy as np
import os; D = json.load(open(os.environ.get('TRADE', '/tmp/claude-1000/s/682900924797/scratchpad/phase/trade.json')))
W = 24; ways = np.array(D['ways']); P = np.array(D['P']); rho = D['rho']; back = np.array([W-1-d for d in range(W)])
def meet(proto):
    # Mean label difference (packet - twin) a meeting on its edge leaves, for a test ray of label 1, the vacuum partner's label psi
    # uniform and independent: F straight on (x+e, d); R1 the test ray turned back (x-e, back d); R2 the partner turned back
    # (x+2e, d); R0 the partner's lost forward path (x, back d) - zero in every reading (E[psi]=0); f the factor on a turn.
    r = rho
    if proto == 'XOR': return dict(F=1-r, R1=r/2, R2=r/2, f=1)
    if proto == 'P1':  return dict(F=1-r, R1=-r/2, R2=-r/2, f=-1)
    if proto == 'P2a': return dict(F=1-r, R1=-r/4, R2=-r/4, f=-1)
    if proto == 'P2b': return dict(F=1-r, R1=-3*r/4, R2=-r/4, f=-1)
    if proto == 'P3':  return dict(F=1-r/2, R1=1j*r/8, R2=1j*r/8, f=1j)
def K(proto, turn):
    f = meet(proto)['f']; M = P.shape[2]
    if proto == 'XOR' or turn == 'T0': return P.sum(2).T.astype(complex)
    if turn == 'T1': return np.einsum('adm,m->da', P, f ** np.arange(M))
    if turn == 'T2':
        Q = P.sum(2); Kt = Q.T.astype(complex) * f; Kt[np.arange(W), np.arange(W)] = np.diag(Q); return Kt
def U(k, proto, turn):
    m = meet(proto); ph = np.exp(-1j * ways @ k)
    M = np.diag(m['F'] * ph + m['R2'] * ph**2).astype(complex); M[back, np.arange(W)] += m['R1'] / ph
    return K(proto, turn) @ M
if __name__ == '__main__':
    out = {}
    for proto, turn in [('XOR','-'), ('P1','T0'), ('P1','T1'), ('P1','T2'), ('P2a','T0'), ('P2a','T1'), ('P2a','T2'), ('P2b','T1'), ('P2b','T2'), ('P3','T0'), ('P3','T1'), ('P3','T2')]:
        rows = []
        for kk in [0, .1, .2, .3, .5, .8, 1.2]:
            for dirn, v in [('x', np.array([1,0,0.])), ('d', np.array([1,1,1.])/np.sqrt(3))]:
                if kk == 0 and dirn == 'd': continue
                ev = np.linalg.eigvals(U(kk*v, proto, turn)); i = np.argmax(abs(ev)); l = ev[i]
                rows.append((dirn, kk, abs(l), np.angle(l)))
        print(proto, turn, ' '.join(f'{d}{k}:|{a:.4f}|∠{w:+.3f}' for d,k,a,w in rows))

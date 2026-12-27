"""The discrete Dirac candidate (§8, §13): a two-component state on the twin 600-cell, carried along each 600-cell link by the
link's own SU(2) element raised to a fraction s (U(a^-1 b)^s; s = 1 is the link's whole element, s = 0 no carrying), across the
twin link unchanged, with the pole split of §2.3 (delta, sign only). Each eigenstate is named by the s = 0 subshell it overlaps
most; the order is Madelung while those names come in Madelung's order, each subshell whole (2(2l+1) states).
Rule-given values of s checked: 1 (the whole link) and the steering turn on the nucleus space (one way round at a 600-cell
point, 63.43 deg in SO(3), against the link's 72 deg: s = 0.881)."""
import json, os, numpy as np
from polytopes import poly, graph
import twin as T
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived')
X = poly('600-cell'); A = graph(X); n = len(X)
MAD = '1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p'.split()
def qmul(a, b):
    w1, x1, y1, z1 = a; w2, x2, y2, z2 = b
    return np.array([w1*w2 - x1*x2 - y1*y2 - z1*z2, w1*x2 + x1*w2 + y1*z2 - z1*y2, w1*y2 - x1*z2 + y1*w2 + z1*x2, w1*z2 + x1*y2 - y1*x2 + z1*w2])
def Us(q, s):
    """SU(2) of the unit quaternion q, to the power s: rotation half-angle a about axis u -> s a"""
    a = np.arccos(np.clip(q[0], -1, 1)); u = q[1:] / (np.linalg.norm(q[1:]) or 1); q = np.concatenate([[np.cos(s * a)], np.sin(s * a) * u])
    return np.array([[q[0] + 1j * q[3], q[2] + 1j * q[1]], [-q[2] + 1j * q[1], q[0] - 1j * q[3]]])
def H(s, delta):
    M = np.zeros((4 * n, 4 * n), complex)
    for sh in (0, 1):
        o = 2 * n * sh
        for a in range(n):
            for b in np.nonzero(A[a])[0]:
                M[o + 2 * a:o + 2 * a + 2, o + 2 * b:o + 2 * b + 2] = -Us(qmul(np.array([X[a][0], -X[a][1], -X[a][2], -X[a][3]]), X[b]), s)
    for a in range(n):
        for c in (0, 1): M[2 * a + c, 2 * n + 2 * a + c] = M[2 * n + 2 * a + c, 2 * a + c] = -1
    w2 = np.concatenate([X[:, 3] ** 2] * 2); M += np.diag(np.repeat(delta * w2, 2))
    return (M + M.conj().T) / 2
def labels(delta):
    """the s = 0 subshells, as projectors: eigvecs of -A_twin + delta w^2, grouped in twin.order's blocks"""
    Hs = -T.twin(1.) + np.diag(delta * np.concatenate([X[:, 3] ** 2] * 2)); e, v = np.linalg.eigh(Hs)
    names, _ = T.order(delta=delta); out = []; i = 0
    for (nn, l) in names:
        m = 2 * l + 1; out.append((f'{nn}{"spdf"[l]}', v[:, i:i + m])); i += m
    return out
def check(s, delta, L):
    e, V = np.linalg.eigh(H(s, delta)); seq = []
    up, dn = V[0::2], V[1::2]
    for k in range(sum(2 * B.shape[1] for _, B in L) + 0):
        ov = [np.linalg.norm(B.conj().T @ up[:, k]) ** 2 + np.linalg.norm(B.conj().T @ dn[:, k]) ** 2 for _, B in L]
        seq.append(int(np.argmax(ov)))
    # Madelung while the names never go back
    ok = 0
    for i in range(1, len(seq)):
        if seq[i] < seq[i - 1]: break
        ok = i
    blocks = 0; cnt = {}
    for j in seq[:ok + 1]: cnt[j] = cnt.get(j, 0) + 1
    whole = [L[j][0] for j in sorted(cnt) if cnt[j] == 2 * L[j][1].shape[1]]
    return seq, whole
if __name__ == '__main__':
    res = {}
    for delta in (.05, .3, .9):
        L = labels(delta); row = {}
        for s in (0, .05, .1, .2, .3, .5, .7, .881, 1.):
            seq, whole = check(s, delta, L); upto = 0
            for nm in MAD:
                if nm in whole: upto += 1
                else: break
            row[s] = upto; print(f'delta {delta}: s {s:<5}: Madelung with whole spin pairs for the first {upto} subshells')
        res[delta] = row
    json.dump({str(k): {str(a): b for a, b in v.items()} for k, v in res.items()}, open(os.path.join(D, 'spin_split.json'), 'w'), indent=0)

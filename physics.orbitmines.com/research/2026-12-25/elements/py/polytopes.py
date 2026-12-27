"""The regular 3-spheres (the six convex regular 4-polytopes) as graphs, and what their spectra count:
does a polytope's adjacency spectrum carry Fock's (k+1)^2, and up to which k?"""
import itertools, json, os, numpy as np
phi = (1 + 5 ** .5) / 2
def even_perms(v):
    out = []
    for p in itertools.permutations(range(4)):
        inv = sum(1 for i in range(4) for j in range(i + 1, 4) if p[i] > p[j])
        if inv % 2 == 0: out.append([v[p[i]] for i in range(4)])
    return out
def signs(v):
    out = set()
    for s in itertools.product([1, -1], repeat=4): out.add(tuple(round(a * b, 12) for a, b in zip(v, s)))
    return [list(x) for x in out]
def uniq(X): return np.array(sorted({tuple(np.round(x, 9)) for x in X}))
def c600():
    X = [list(s) for s in itertools.product([.5, -.5], repeat=4)]
    X += [list(v) for i in range(4) for sg in (1, -1) for v in [[sg if j == i else 0 for j in range(4)]]]
    for p in even_perms([phi / 2, .5, 1 / (2 * phi), 0]): X += signs(p)
    return uniq(X)
def poly(name):
    if name == '5-cell':
        X = np.eye(5) - .2; U, S, Vt = np.linalg.svd(X); X = X @ Vt[:4].T
    elif name == '16-cell': X = np.vstack([np.eye(4), -np.eye(4)])
    elif name == '8-cell': X = np.array(list(itertools.product([.5, -.5], repeat=4)))
    elif name == '24-cell': X = uniq([s for p in itertools.permutations([1, 1, 0, 0]) for s in signs(list(p))])
    elif name == '600-cell': X = c600()
    elif name == '120-cell':
        Y = c600(); A = graph(Y); nb = [set(np.nonzero(A[i])[0]) for i in range(len(Y))]
        cells = {tuple(sorted(c)) for a in range(len(Y)) for b in nb[a] for c_ in [nb[a] & nb[b]] for c in [(a, b, x, y) for x in c_ for y in c_ & nb[x]]}
        X = np.array([Y[list(c)].mean(0) for c in cells])
    X = X / np.linalg.norm(X, axis=1)[:, None]
    return X
def graph(X):
    D = np.linalg.norm(X[:, None] - X[None], axis=2); d = np.min(D[D > 1e-9])
    return (np.abs(D - d) < 1e-6).astype(float)
def spectrum(A, tol=1e-6):
    w = np.sort(np.linalg.eigvalsh(A))[::-1]; out = []
    for x in w:
        if out and abs(out[-1][0] - x) < tol: out[-1][1] += 1
        else: out.append([x, 1])
    return out
if __name__ == '__main__':
    res = {}
    for nm in ['5-cell', '16-cell', '8-cell', '24-cell', '600-cell', '120-cell']:
        X = poly(nm); A = graph(X); sp = spectrum(A)
        # how far the multiplicities, from the top, follow 1, 4, 9, 16, ...
        k = 0
        while k < len(sp) and sp[k][1] == (k + 1) ** 2: k += 1
        res[nm] = dict(points=len(X), ways=int(A[0].sum()), spectrum=[[round(a, 4), m] for a, m in sp], fock_levels=k, fock_capacity=2 * sum((j + 1) ** 2 for j in range(k)))
        print(f"{nm:9s} {len(X):4d} pts, {int(A[0].sum())} ways; multiplicities {[m for _, m in sp]}; Fock (k+1)^2 holds for k < {k}: holds {res[nm]['fock_capacity']} electrons")
    json.dump(res, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived', 'polytopes.json'), 'w'), indent=1)

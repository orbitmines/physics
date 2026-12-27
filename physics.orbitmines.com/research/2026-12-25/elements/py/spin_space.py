"""§17, two per state from the space, at the counting level:
  doubled   two ways on every link of the 600-cell (a multigraph). Points: adjacency 2A, the same levels, so no second state.
            Ways (the rays' own space, non-backtracking walk, a ray may come back along the link's other way): the
            layer-alike modes follow 2A (Ihara-Bass with q = 23); the layer-opposite ones only reverse (eigenvalues +-1). So the
            two ways of a link do not give two states at one level.
  copies    two unjoined copies of the twin space (four 600-cells, joined in pairs): every level exactly twice, no number.
            Glued into one lattice, the copies are joined through it, and whatever splits them comes from the gluing (untested)."""
import json, os, numpy as np
from polytopes import poly, graph
import twin as T
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived')
X = poly('600-cell'); A = graph(X); n = len(X)
edges = [(a, b) for a in range(n) for b in range(a + 1, n) if A[a, b]]
ways = [(a, b, L) for a, b in edges for L in (0, 1)] + [(b, a, L) for a, b in edges for L in (0, 1)]; idx = {w: i for i, w in enumerate(ways)}
B = np.zeros((len(ways), len(ways)))
for (a, b, L), i in idx.items():
    for c in np.nonzero(A[b])[0]:
        for L2 in (0, 1):
            if c == a and L2 == L: continue   # not straight back along the same way
            B[i, idx[(b, c, L2)]] = 1
mu = np.linalg.eigvals(B); mu = mu[np.argsort(-np.abs(mu))]
r = np.round(mu, 3); vals, cnt = np.unique(r, return_counts=True); order = np.argsort(-np.abs(vals))
top = [(str(vals[i]), int(cnt[i])) for i in order[:14]]
print('doubled ways: largest eigenvalues (value, multiplicity):', top)
print('   count at +1 / -1:', int(np.sum(np.abs(mu - 1) < 1e-6)), int(np.sum(np.abs(mu + 1) < 1e-6)), 'of', len(mu))
H4 = np.kron(np.eye(2), -T.twin(1.)); e = np.round(np.linalg.eigvalsh(H4), 6); v, c = np.unique(e, return_counts=True)
print('copies: lowest levels (energy, multiplicity):', list(zip(v[:8].tolist(), c[:8].tolist())), '(twin alone: 1,1,4,4,9,9,…)')
json.dump(dict(doubled_top=top, copies=list(zip(v[:8].tolist(), c[:8].tolist()))), open(os.path.join(D, 'spin_space.json'), 'w'), indent=0)

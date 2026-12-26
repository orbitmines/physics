"""§27-29 (round six): the rays' own order of a nucleus space's families (js/batch12.sh; raw runs in
~/Desktop/orbitmines/scratch-elements-pics/derived/modes/6*_*). Families = eigenspaces of the nucleus graph (one sheet or twin),
highest level first = the shape's order. The rays' order = slowest decay first, t 8-38, mean over the coin starts.
Scores of an order: the cumulative sizes of its families up to 60 against Madelung's subshell ends / 2 (mad: hit of 20, wrong: not
one of them) and the noble gases / 2 (noble, of 7). Noise: the same read on the two halves of the starts.
Twisted sector (SYMM runs): the share of the nucleus's net polarity in families odd under x -> -x, tick by tick.
Writes derived/modes6.json."""
import json, os, glob, sys, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'derived'); RAW = '/home/fadi/Desktop/orbitmines/scratch-elements-pics/derived/modes/'
sys.path.insert(0, H); from modes3 import tau
NOBLE = [1, 5, 9, 18, 27, 43, 59]; MAD = [1, 2, 5, 6, 9, 10, 15, 18, 19, 24, 27, 28, 35, 40, 43, 44, 51, 56, 59, 60]
def adj(name):
    f = os.path.join(D, f'{name}.json'); f = f if os.path.exists(f) else '/home/fadi/Desktop/orbitmines/scratch-elements-pics/derived/graphs/' + name + '.json'
    S = json.load(open(f)); n = len(S['X']); A = np.zeros((n, n))
    for a, b in S['E']: A[a, b] += 1; A[b, a] += 1   # parallel ways (§31) count each
    return A, np.array(S['X'])
def fams(M):
    e, U = np.linalg.eigh(M); e = e[::-1]; U = U[:, ::-1]; out = []; i = 0
    while i < len(e):
        j = i
        while j < len(e) and abs(e[j] - e[i]) < 1e-6: j += 1
        out.append((float(e[i]), U[:, i:j])); i = j
    return out
def score(dims):
    cum = [int(c) for c in np.cumsum(dims) if c <= 60]
    return dict(noble=sum(c in cum for c in NOBLE), mad=sum(c in cum for c in MAD), wrong=sum(c not in MAD for c in cum), cum=cum[:12])
def rates(runs, F):
    E = np.mean([np.stack([((v @ B) ** 2).sum(1) for _, B in F], 1) for v in runs], 0); t = np.arange(8, 39)
    return np.array([-np.polyfit(t, np.log(np.maximum(E[t - 1, k], 1e-30)), 1)[0] for k in range(len(F))]), E
def read(prefix):
    fs = sorted(glob.glob(RAW + prefix + '_*.json'))
    if not fs: return None
    ds = [json.load(open(f)) for f in fs]; d0 = ds[0]; A, X = adj(d0['graph']); n = len(A)
    M = A if d0['kind'] == 'S3' else np.block([[A, np.eye(n)], [np.eye(n), A]])
    F = fams(M); dims = [B.shape[1] for _, B in F]
    runs = [np.array([d['perv'][str(t)] for t in range(1, 41)]) for d in ds]
    val, E = rates(runs, F); h1, _ = rates(runs[0::2], F); h2, _ = rates(runs[1::2], F)
    order = list(np.argsort(val)); shape = list(range(len(F)))
    o1, o2 = list(np.argsort(h1)), list(np.argsort(h2))
    out = dict(prefix=prefix, runs=len(ds), graph=d0['graph'], kind=d0['kind'], dims=dims, rates=val.tolist(), noise=float(np.median(np.abs(h1 - h2))),
               tau=tau(order, shape), tau_halves=[tau(o1, shape), tau(o2, shape)], halves_agree=tau(o1, o2),
               shape_score=score(dims), rays_score=score([dims[k] for k in order]), rays_rev_score=score([dims[k] for k in order[::-1]]),
               halves_score=[score([dims[k] for k in o]) for o in (o1, o2)], halves_rev_score=[score([dims[k] for k in o[::-1]]) for o in (o1, o2)], last=dims[order[-1]], rays_order_dims=[dims[k] for k in order][:14])
    if d0.get('symm'):   # parity of each family under x -> -x (one sheet)
        anti = [X.tolist().index((-X[v]).tolist()) if False else int(np.argmin(np.abs(X + X[v]).sum(1))) for v in range(n)]
        P = np.zeros((n, n)); P[np.arange(n), anti] = 1
        par = [float(np.trace(B.T @ P @ B) / B.shape[1]) for _, B in F]; odd = [k for k in range(len(F)) if par[k] < 0]
        out['parity'] = par; out['odd_share'] = (E[:, odd].sum(1) / E.sum(1)).tolist()
        oo = [k for k in order if k in odd]; out['odd_rays_order_dims'] = [dims[k] for k in oo]; out['odd_tau'] = tau(oo, [k for k in shape if k in odd])
        ev = [k for k in order if k not in odd]; out['even_tau'] = tau(ev, [k for k in shape if k not in odd])
    return out
if __name__ == '__main__':
    res = {}
    pre = sorted({os.path.basename(f).rsplit('_', 1)[0] for f in glob.glob(RAW + (sys.argv[1] if len(sys.argv) > 1 else '6') + '*_*.json')})
    for p in pre:
        r = read(p)
        if not r: continue
        res[p] = r; ss, rs = r['shape_score'], r['rays_score']
        extra = f"  odd share t4 {r['odd_share'][3]:.2f} t7 {r['odd_share'][6]:.2f} t20 {r['odd_share'][19]:.2f} t40 {r['odd_share'][39]:.2f} odd-tau {r['odd_tau']:+.2f} even-tau {r['even_tau']:+.2f}" if 'odd_share' in r else ''
        print(f"{p:28s} ({r['runs']:2d}) tau {r['tau']:+.2f} halves {r['tau_halves'][0]:+.2f}/{r['tau_halves'][1]:+.2f}  shape mad {ss['mad']:2d} wrong {ss['wrong']:2d} noble {ss['noble']} | rays mad {rs['mad']:2d} wrong {rs['wrong']:2d} noble {rs['noble']}  rays dims {r['rays_order_dims'][:9]}{extra}")
        rr, h, hr = r['rays_rev_score'], r['halves_score'], r['halves_rev_score']
        print(f"{'':28s}      reversed: mad {rr['mad']:2d} wrong {rr['wrong']:2d} noble {rr['noble']} | halves mad/wrong {h[0]['mad']}/{h[0]['wrong']} {h[1]['mad']}/{h[1]['wrong']} reversed {hr[0]['mad']}/{hr[0]['wrong']} {hr[1]['mad']}/{hr[1]['wrong']} | slowest-last family dim {r['last']}")
    json.dump(res, open(os.path.join(D, sys.argv[2] if len(sys.argv) > 2 else 'modes6.json'), 'w'), indent=0)

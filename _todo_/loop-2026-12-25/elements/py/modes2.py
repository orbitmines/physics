"""§16: the family order the dynamics keeps, on any nucleus graph (RP3, one 600-cell, the twin 600-cell), against the order its
shape gives (the graph's own levels, highest adjacency first). Data: derived/modes/n_<graph><kind>_<glue>_<land>_<ls>.json
(js/batch8.sh) and m_* (batch6, twin 600-cell). Families: the graph's eigenspaces (top 5 levels) x sheet parity if two sheets."""
import json, os, glob, sys, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'derived')
def graph(name):
    S = json.load(open(os.path.join(D, f'{name}.json'))); n = len(S['X']); A = np.zeros((n, n))
    for a, b in S['E']: A[a, b] = A[b, a] = 1
    e, U = np.linalg.eigh(A); e = e[::-1]; U = U[:, ::-1]; fams = []; i = 0
    while i < n and len(fams) < 5:
        j = i
        while j < n and abs(e[j] - e[i]) < 1e-6: j += 1
        fams.append((round(float(e[i]), 3), U[:, i:j])); i = j
    return n, fams
def families(runs, n, fams, sheets):
    out = {}
    for k, (lev, B) in enumerate(fams):
        for par in ((+1, -1) if sheets == 2 else (0,)):
            E = []
            for v in runs:
                s = v[:, :n] if sheets == 1 else (v[:, :n] + par * v[:, n:2 * n]) / np.sqrt(2); E.append(((s @ B) ** 2).sum(1))
            E = np.mean(E, 0); t = np.arange(8, 39)
            rate = -np.polyfit(t, np.log(np.maximum(E[t - 1], 1e-30)), 1)[0]
            out[f'L{k}({B.shape[1]}){"" if not par else ("+" if par > 0 else "-")}'] = dict(level=lev, mult=B.shape[1], rate=float(rate), held=float(E[39] / max(E[4], 1e-30)))
    return out
def agree(order, shape):
    """Kendall tau between the dynamics' order (slowest first) and the shape's (highest level first, + before - as in §2)"""
    pos = {k: i for i, k in enumerate(order)}; s = [pos[k] for k in shape]; c = d = 0
    for i in range(len(s)):
        for j in range(i + 1, len(s)): c += s[j] > s[i]; d += s[j] < s[i]
    return (c - d) / max(c + d, 1)
if __name__ == '__main__':
    res = {}
    for pat, gname, sheets in [('n_rp3S3_', 'rp3', 1), ('n_rp3S3x2_', 'rp3', 2), ('n_s3S3_', 's3', 1), ('m_', 's3', 2)]:
        n, fams = graph(gname)
        tags = sorted({os.path.basename(f).rsplit('_', 1)[0] for f in glob.glob(os.path.join(D, 'modes', pat + '*.json'))})
        for tag in tags:
            runs = [np.array([json.load(open(f))['perv'][str(t)] for t in range(1, 41)]) for f in sorted(glob.glob(os.path.join(D, 'modes', tag + '_*.json')))]
            fam = families(runs, n, fams, sheets); order = sorted(fam, key=lambda k: fam[k]['rate'])
            shape = [k for k in fam]   # built in shape order: level by level, + then -
            res[tag] = dict(graph=gname, sheets=sheets, runs=len(runs), families=fam, order=order, tau=agree(order, shape))
            print(f"{tag:28s} ({len(runs)}) tau {res[tag]['tau']:+.2f}  slowest first: {' '.join(order)}")
    json.dump(res, open(os.path.join(D, 'modes2.json'), 'w'), indent=0)

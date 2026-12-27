"""§20-21: families of the nucleus space read from runs (js/batch9.sh, batch10.sh; raw runs in
~/Desktop/orbitmines/scratch-elements-pics/derived/modes/). Families are the eigenspaces of the nucleus graph itself (plain or
twisted twin, RP3, twin RP3), highest level first, which is the shape's order. For the two copies (S3x4), each twin family is read
on copy A, copy B, and their sum and difference.
  decay (coin-lit runs): each family's decay rate, t 8-38 (slowest first is the dynamics' order); tau against the shape.
  fill (nothing lit, hand-back builds +): each family's share per state, t 80-120 (most first is the filling order)."""
import json, os, glob, sys, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'derived'); RAW = '/home/fadi/Desktop/orbitmines/scratch-elements-pics/derived/modes/'
def adj(name):
    S = json.load(open(os.path.join(D, f'{name}.json'))); n = len(S['X']); A = np.zeros((n, n))
    for a, b in S['E']: A[a, b] = A[b, a] = 1
    return A
def M_of(graph, kind, twist):
    A = adj(graph); n = len(A)
    if kind == 'S3': return A
    P = np.eye(n)
    if twist != '1': perm = json.load(open(os.path.join(D, f'twist_{twist}.json'))); P = np.zeros((n, n)); P[np.arange(n), perm] = 1
    return np.block([[A, P], [P.T, A]])
def fams(M, top=99):   # every level of the graph
    e, U = np.linalg.eigh(M); e = e[::-1]; U = U[:, ::-1]; out = []; i = 0
    while i < len(e) and len(out) < top:
        j = i
        while j < len(e) and abs(e[j] - e[i]) < 1e-6: j += 1
        out.append((round(float(e[i]), 3), U[:, i:j])); i = j
    return out
def tau(order, shape):
    pos = {k: i for i, k in enumerate(order)}; s = [pos[k] for k in shape]; c = d = 0
    for i in range(len(s)):
        for j in range(i + 1, len(s)): c += s[j] > s[i]; d += s[j] < s[i]
    return (c - d) / max(c + d, 1)
def load(tag):
    runs = []
    for f in sorted(glob.glob(RAW + tag + '_*.json')):
        d = json.load(open(f)); T = max(map(int, d['perv'])); runs.append((d, np.array([d['perv'][str(t)] for t in range(1, T + 1)])))
    return runs
def read(tag, mode):
    runs = load(tag)
    if not runs: return None
    d0 = runs[0][0]; graph = 'rp3' if tag.startswith('rP_') else 's3'; kind = d0['kind']; tw = str(d0.get('twist', '1'))
    copies = kind == 'S3x4'; M = M_of(graph, 'S3x2' if copies else kind, tw); F = fams(M); n2 = len(M)
    labels = [f'{i}:{v}({B.shape[1]})' for i, (v, B) in enumerate(F)]
    parts = {'': lambda v: v[:, :n2]} if not copies else {'A': lambda v: v[:, :n2], 'B': lambda v: v[:, n2:2 * n2], 'A+B': lambda v: (v[:, :n2] + v[:, n2:2 * n2]) / np.sqrt(2), 'A-B': lambda v: (v[:, :n2] - v[:, n2:2 * n2]) / np.sqrt(2)}
    out = dict(tag=tag, runs=len(runs), kind=kind, twist=tw, graph=graph)
    for pn, part in parts.items():
        E = np.mean([np.stack([((part(v) @ B) ** 2).sum(1) for _, B in F], 1) for _, v in runs], 0)   # ticks x families
        if mode == 'decay':
            t = np.arange(8, 39); val = [float(-np.polyfit(t, np.log(np.maximum(E[t - 1, k], 1e-30)), 1)[0]) for k in range(len(F))]; order = [labels[k] for k in np.argsort(val)]
        else:
            val = [float(E[79:120, k].mean() / F[k][1].shape[1]) for k in range(len(F))]; order = [labels[k] for k in np.argsort(val)[::-1]]
        out[pn or 'all'] = dict(values=val, order=order, tau=tau(order, labels))
    return out
if __name__ == '__main__':
    res = {}
    for mode, pats in (('decay', ['r_tw1_radial', 'r_tw1_shuffle', 'r_tw2_radial', 'r_tw2_shuffle', 'r_tw10_radial', 'r_tw10_shuffle', 'rH_tw1_radial', 'rH_tw2_radial', 'rC_radial', 'rC_shuffle', 'rCH_radial', 'rCH_shuffle', 'rP_S3', 'rP_S3x2', 'fH_tw1_radial', 'fH_tw1_shuffle', 'fC_radial', 'fC_shuffle']),
                       ('fill', ['hF_tw1_radial', 'hF_tw1_shuffle', 'hF_tw2_radial', 'hF_tw2_shuffle', 'hF_C_radial', 'hF_C_shuffle'])):
        for tag in pats:
            r = read(tag, mode)
            if not r: continue
            res[f'{mode}:{tag}'] = r
            for pn in ('all', 'A', 'B', 'A+B', 'A-B'):
                if pn in r: print(f"{mode:5s} {tag:16s} {pn:4s} ({r['runs']:2d}) tau {r[pn]['tau']:+.2f}  {' '.join(o.split('(')[0].split(':')[0] + '(' + o.split('(')[1] for o in r[pn]['order'])}")
    json.dump(res, open(os.path.join(D, 'modes3.json'), 'w'), indent=0)

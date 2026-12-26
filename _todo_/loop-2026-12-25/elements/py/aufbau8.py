"""§36 (round eight): aufbau on the cloud. Electrons added one at a time onto the twin nucleus held by hand-back (9a_T; control: plain
space, no nucleus, 9p_P), each the same quantum of - (12 shell points at r 3.6 on a coin, one way in 4), every 25 ticks from t 80.
For electron i, the increment of the cloud outside the nucleus (r < 4): net(t_i + d) - net(t_i - 1), d = 1, 2, 3, 5, 10.
Read per run, then averaged: its angular power per mode C_l / (2l + 1) for l = 0..4 (spherical harmonics on radial shells of 0.25,
summed over shells), the dominant l, the radial nodes of that l (sign changes of its radial function over shells above 20% of the
largest), and how much of the quantum is still there (sum at t_i + d over sum at t_i + 1).
Target with the factor 2 put in: 1s 1s 2s 2s 2p 2p 2p 2p, i.e. l = 0 0 0 0 1 1 1 1, radial nodes 0 0 1 1 0 0 0 0.
Writes derived/aufbau8.json."""
import json, os, glob, numpy as np
from scipy.special import sph_harm   # sph_harm(m, l, azimuth, polar)
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'derived'); RAW = '/home/fadi/Desktop/orbitmines/scratch-elements-pics/derived/modes/'
LMAX = 4; T0, GAP, NE = 80, 25, 8; DS = [1, 2, 3, 5, 10]
def basis(at):
    x, y, z = at.T; r = np.sqrt(x * x + y * y + z * z); th = np.arccos(np.clip(z / np.maximum(r, 1e-9), -1, 1)); ph = np.arctan2(y, x)
    Y = {l: np.array([sph_harm(mm, l, ph, th) for mm in range(-l, l + 1)]) for l in range(LMAX + 1)}; sh = np.floor(r / .25).astype(int); return Y, sh
def read(v, Y, sh):
    shells = sorted(set(sh)); P = np.zeros(LMAX + 1); A = {l: [] for l in range(LMAX + 1)}
    for s_ in shells:
        k = sh == s_
        for l in range(LMAX + 1):
            a = (Y[l][:, k].conj() * v[k]).sum(1); A[l].append(a); P[l] += (np.abs(a) ** 2).sum()
    per = P / (2 * np.arange(LMAX + 1) + 1); L = int(np.argmax(per)); a = np.array(A[L]); amp = np.linalg.norm(a, axis=1); ref = a[np.argmax(amp)]
    f = np.real(a @ ref.conj()); keep = amp > .2 * amp.max(); fs = f[keep]; nodes = int(np.sum(np.sign(fs[1:]) != np.sign(fs[:-1])))
    return per, L, nodes
res = {}
for pre in ('9a_T', '9q_P'):
    fs = sorted(glob.glob(RAW + pre + '_*.json'))
    if not fs: continue
    per_e = {d: [[] for _ in range(NE)] for d in DS}; stay = {d: [[] for _ in range(NE)] for d in DS}; Ls = {d: [[] for _ in range(NE)] for d in DS}; Ns = {d: [[] for _ in range(NE)] for d in DS}
    for f in fs:
        rows = json.load(open(f))['rows']; at = np.array(rows['cloudAt']); Y, sh = basis(at)
        for i in range(NE):
            ti = T0 + i * GAP; base = np.array(rows[f'c{ti - 1}']); one = np.array(rows[f'c{ti + 1}']) - base
            for d in DS:
                inc = np.array(rows[f'c{ti + d}']) - base; per, L, nodes = read(inc, Y, sh)
                per_e[d][i].append(per / per.sum()); Ls[d][i].append(L); Ns[d][i].append(nodes); stay[d][i].append(inc.sum() / one.sum() if abs(one.sum()) > 1e-9 else np.nan)
    out = {}
    for d in DS:
        out[d] = dict(per_mode=[np.mean(per_e[d][i], 0).round(3).tolist() for i in range(NE)], dominant_l=[np.bincount(Ls[d][i], minlength=LMAX + 1).tolist() for i in range(NE)],
                      nodes=[float(np.mean(Ns[d][i])) for i in range(NE)], left=[float(np.nanmean(stay[d][i])) for i in range(NE)], mean_l=[int(np.argmax(np.mean(per_e[d][i], 0))) for i in range(NE)])
    res[pre] = out
    for d in DS:
        o = out[d]; print(f"{pre} t_i+{d:2d}: dominant l (mean spectrum) {o['mean_l']}  left {[round(x, 2) for x in o['left']]}  nodes {[round(x, 1) for x in o['nodes']]}")
    print(f"{pre} per-mode power at t_i+2, electron 1 and 5: {out[2]['per_mode'][0]} {out[2]['per_mode'][4]}")
json.dump(res, open(os.path.join(D, 'aufbau8.json'), 'w'), indent=0)

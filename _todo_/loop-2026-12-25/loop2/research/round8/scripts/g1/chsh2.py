import json, glob, numpy as np
D = {ab: sum([json.load(open(f)) for f in sorted(glob.glob(f'bell_G1*_{ab}.json'))], []) for ab in ['00', '01', '10', '11']}
n = len(D['00']); print('seeds per setting', {k: len(v) for k, v in D.items()})
for t in [25, 26, 27, 30, 33, 36, 40]:
    allA = np.concatenate([[r['rows'][t - 1]['jm'][0] for r in D[ab]] for ab in D]); allB = np.concatenate([[r['rows'][t - 1]['jm'][1] for r in D[ab]] for ab in D])
    mA, mB = np.median(allA), np.median(allB); E = {}; mar = {}; raw = {}
    for ab, runs in D.items():
        A = np.array([1 if r['rows'][t - 1]['jm'][0] >= mA else -1 for r in runs]); B = np.array([1 if r['rows'][t - 1]['jm'][1] >= mB else -1 for r in runs])
        E[ab] = (A * B).mean(); mar[ab] = (A.mean(), B.mean())
        raw[ab] = (np.mean([r['rows'][t - 1]['jm'][0] for r in runs]), np.mean([r['rows'][t - 1]['jm'][1] for r in runs]), np.std([r['rows'][t - 1]['jm'][0] for r in runs]) / np.sqrt(len(runs)), np.std([r['rows'][t - 1]['jm'][1] for r in runs]) / np.sqrt(len(runs)))
    Ss = max(abs(E['00'] + E['01'] + E['10'] - E['11']), abs(E['00'] + E['01'] - E['10'] + E['11']), abs(E['00'] - E['01'] + E['10'] + E['11']), abs(-E['00'] + E['01'] + E['10'] + E['11']))
    sigB = max(abs(mar['00'][1] - mar['10'][1]), abs(mar['01'][1] - mar['11'][1])); sigA = max(abs(mar['00'][0] - mar['01'][0]), abs(mar['10'][0] - mar['11'][0]))
    # raw (unthresholded) far-setting dependence of each mouth's closed-way +, in its own standard errors
    zB = max(abs(raw['00'][1] - raw['10'][1]) / np.hypot(raw['00'][3], raw['10'][3]), abs(raw['01'][1] - raw['11'][1]) / np.hypot(raw['01'][3], raw['11'][3]))
    zA = max(abs(raw['00'][0] - raw['01'][0]) / np.hypot(raw['00'][2], raw['01'][2]), abs(raw['10'][0] - raw['11'][0]) / np.hypot(raw['10'][2], raw['11'][2]))
    print(f't{t} (K={t - 24}): max|S| {Ss:.2f} (±{4 / np.sqrt(n):.2f}) | sign-marginal B|a {sigB:.2f}, A|b {sigA:.2f} (noise ~{2 / np.sqrt(n):.2f}) | raw mean shift z: B|a {zB:.1f}, A|b {zA:.1f}')

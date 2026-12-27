"""G1: CHSH on the two-mouth nucleus. Outcome at each mouth = sign of its closed-way + at t against the median over all runs of
that mouth at t (ties -> +1). Settings a in {0,1} (mouth A ways 0 or 2 mod 4), b in {0,1} (mouth B ways 1 or 3 mod 4), probed at t24."""
import json, numpy as np
D = {ab: json.load(open(f'bell_G1_{ab}.json')) for ab in ['00', '01', '10', '11']}
for t in [25, 26, 27, 28, 30, 33, 36, 40]:
    allA = np.concatenate([[r['rows'][t - 1]['jm'][0] for r in D[ab]] for ab in D]); allB = np.concatenate([[r['rows'][t - 1]['jm'][1] for r in D[ab]] for ab in D])
    mA, mB = np.median(allA), np.median(allB); E = {}; mar = {}
    for ab, runs in D.items():
        A = np.array([1 if r['rows'][t - 1]['jm'][0] >= mA else -1 for r in runs]); B = np.array([1 if r['rows'][t - 1]['jm'][1] >= mB else -1 for r in runs])
        E[ab] = (A * B).mean(); mar[ab] = (A.mean(), B.mean())
    S = E['00'] + E['01'] + E['10'] - E['11']
    Ss = max(abs(E['00'] + E['01'] + E['10'] - E['11']), abs(E['00'] + E['01'] - E['10'] + E['11']), abs(E['00'] - E['01'] + E['10'] + E['11']), abs(-E['00'] + E['01'] + E['10'] + E['11']))
    # no-signalling: B's marginal should not depend on a (for each b), A's not on b
    sigB = max(abs(mar['00'][1] - mar['10'][1]), abs(mar['01'][1] - mar['11'][1])); sigA = max(abs(mar['00'][0] - mar['01'][0]), abs(mar['10'][0] - mar['11'][0]))
    n = len(D['00'])
    print(f't{t} (K={t - 24}): E {", ".join(f"{k}:{v:+.2f}" for k, v in E.items())} | max|S| {Ss:.2f} (±{2 * 2 / np.sqrt(n):.2f}) | signalling B|a {sigB:.2f}, A|b {sigA:.2f} (noise ~{2 / np.sqrt(n):.2f})')

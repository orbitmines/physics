"""Reads derived/ks_*.json against the targets: sizes against HF, IE1 against NIST, ground configurations against NIST."""
import json, os, numpy as np
from data import neutral_configs, ionization, hf
from targets import MADELUNG, fill, label
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived')
L = lambda k: json.load(open(os.path.join(D, f'ks_{k}.json')))
EXC = [24, 29, 41, 42, 44, 45, 46, 47, 57, 58, 64, 78, 79, 89, 90, 91, 92, 93, 96, 103]
if __name__ == '__main__':
    out = {}
    size = L('size'); tg = json.load(open(os.path.join(D, 'targets.json'))); ri, ro = [], []
    for Z, v in size.items():
        hfo = [o for o in tg['hf'][Z] if o['electrons'] > 0]; outer = max(hfo, key=lambda o: o['energy']); k = {(o['n'], o['l']): o for o in v['orb']}
        for o in hfo:
            if (o['n'], o['l']) in k: (ro if o is outer else ri).append(k[(o['n'], o['l'])]['r_mean'] / o['r_mean'])
    out['size_inner'] = [float(np.median(ri)), float(np.percentile(ri, 10)), float(np.percentile(ri, 90))]
    out['size_outer'] = [float(np.median(ro)), float(np.percentile(ro, 10)), float(np.percentile(ro, 90))]
    ion = ionization(); ie = L('ie'); err = []
    for Z, v in ie.items():
        if v is None: continue
        real = ion.get((int(Z), 0), (None,))[0]
        if real and np.isfinite(real): err.append(abs(v['ie'] - real) / real)
    out['ie1_median_error'] = float(np.median(err)); out['ie1_n'] = len(err)
    conf = L('conf'); cf = neutral_configs(); right, exc_right, mad_right = [], [], []
    for Z, v in conf.items():
        Z = int(Z); real = cf[Z][1]; best = v['best']
        if best == real: right.append(Z)
        if Z in EXC and best == real: exc_right.append(Z)
        if Z not in EXC and best == real: mad_right.append(Z)
    out['conf_right'] = len(right); out['conf_exceptions_right'] = exc_right; out['conf_regular_right'] = len(mad_right)
    out['conf_wrong_regular'] = [int(Z) for Z in conf if int(Z) not in EXC and conf[Z]['best'] != cf[int(Z)][1]]
    json.dump(out, open(os.path.join(D, 'ks_report.json'), 'w'), indent=0); print(json.dumps(out, indent=0))

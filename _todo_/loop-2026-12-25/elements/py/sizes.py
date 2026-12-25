"""Sizes and energies: Thomas-Fermi-Latter (Z only) against Koga's Hartree-Fock orbitals and NIST's first ionization energies."""
import json, os, numpy as np
from data import neutral_configs, ionization
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived')
HA = 27.211386
if __name__ == '__main__':
    tg = json.load(open(os.path.join(D, 'targets.json'))); T = json.load(open(os.path.join(D, 'tfl.json'))); ie = ionization(); cf = neutral_configs()
    rat = {'inner': [], 'outer': []}; rows = []
    for Z in range(1, 104):
        hf = tg['hf'][str(Z)]; t = {(s['n'], s['l']): s for s in T[str(Z)]}
        occ = [o for o in hf if o['electrons'] > 0]; outer = max(occ, key=lambda o: o['energy'])
        for o in occ:
            if (o['n'], o['l']) in t: rat['outer' if o is outer else 'inner'].append(t[(o['n'], o['l'])]['r_mean'] / o['r_mean'])
        # the outermost orbital: its size and energy, three ways
        tt = t.get((outer['n'], outer['l']))
        rows.append(dict(Z=Z, sym=cf[Z][0], orb=f"{outer['n']}{'spdf'[outer['l']]}", hf_r=outer['r_mean'], tfl_r=tt['r_mean'] if tt else None, hf_E=-outer['energy'] * HA, tfl_E=-tt['E'] * HA if tt else None, ie=ie[(Z, 0)][0]))
    for k, v in rat.items(): v = np.array(v); print(f"{k:5s} orbitals: TFL <r> / HF <r>: median {np.median(v):.3f}, 10-90% {np.percentile(v, 10):.2f}-{np.percentile(v, 90):.2f} (n={len(v)})")
    a = np.array([[r['hf_r'], r['tfl_r'] or np.nan, r['hf_E'], r['tfl_E'] or np.nan, r['ie']] for r in rows])
    ok = np.isfinite(a).all(1)
    print('first ionization energy against NIST: HF Koopmans median |error| %.0f%%, TFL %.0f%%' % (100 * np.median(np.abs(a[ok, 2] / a[ok, 4] - 1)), 100 * np.median(np.abs(a[ok, 3] / a[ok, 4] - 1))))
    print('correlation over Z of the outermost size, TFL vs HF: %.2f;  of IE1: HF %.2f, TFL %.2f' % (np.corrcoef(a[ok, 0], a[ok, 1])[0, 1], np.corrcoef(a[ok, 2], a[ok, 4])[0, 1], np.corrcoef(a[ok, 3], a[ok, 4])[0, 1]))
    for r in rows:
        if r['Z'] in (1, 2, 3, 6, 10, 11, 18, 19, 26, 29, 36, 54, 55, 86):
            print(f"  {r['sym']:2s} {r['orb']}: <r> HF {r['hf_r']:.2f}  TFL {r['tfl_r']:.2f} bohr | IE1 NIST {r['ie']:.2f}  HF {r['hf_E']:.2f}  TFL {r['tfl_E']:.2f} eV")
    json.dump(rows, open(os.path.join(D, 'sizes.json'), 'w'), indent=0)

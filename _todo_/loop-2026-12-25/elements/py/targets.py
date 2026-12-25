"""The targets, read off the generated catalogues: ground configurations, Madelung and its exceptions, the periods,
first ionization energies, and the Hartree-Fock shells (each orbital's <r> and peak, the atom's radial density)."""
import json, os, numpy as np
from data import *
OUT = os.path.join(HERE, '..', 'derived')
L = 'spdf'
def label(n, l): return f'{n}{L[l]}'
MADELUNG = sorted([(n, l) for n in range(1, 8) for l in range(0, min(n, 4))], key=lambda t: (t[0] + t[1], t[0]))
def fill(Z, order, cap=lambda n, l: 2 * (2 * l + 1)):
    out = {}; left = Z
    for n, l in order:
        if left <= 0: break
        k = min(cap(n, l), left); out[label(n, l)] = k; left -= k
    return out
if __name__ == '__main__':
    cf = neutral_configs(); ie = ionization(); H = hf()
    rows = []; exc = []
    for Z in sorted(cf):
        sym, c = cf[Z]; m = fill(Z, MADELUNG)
        if c != m: exc.append((Z, sym, {k: c.get(k, 0) - m.get(k, 0) for k in set(c) | set(m) if c.get(k, 0) != m.get(k, 0)}))
        rows.append(dict(Z=Z, sym=sym, config=c, madelung=m, ie1=ie.get((Z, 0), (np.nan,))[0]))
    # noble gases: every occupied subshell full and the last one is p (or 1s2)
    noble = [Z for Z in sorted(cf) if all(v == 2 * (2 * 'spdf'.index(k[1]) + 1) for k, v in cf[Z][1].items()) and (Z == 2 or max(cf[Z][1], key=lambda k: MADELUNG.index((int(k[0]), 'spdf'.index(k[1]))))[1] == 'p')]
    print('noble (closed, ending in p):', noble, 'period lengths', np.diff([0] + noble).tolist())
    print(f'Madelung exceptions: {len(exc)} of {len(cf)}')
    for e in exc: print('  ', e)
    # HF shells
    r = np.geomspace(1e-5, 40, 6000)
    hfs = {}
    for Z, orbs in H.items():
        rho = np.zeros_like(r); o = []
        for n, l, el, E, b in orbs:
            R = radial(b, r); w = R ** 2 * r ** 2
            o.append(dict(n=n, l=l, electrons=el, energy=E, r_mean=float(np.trapezoid(w * r, r)), r_peak=float(r[np.argmax(w)])))
            rho += el * w
        hfs[Z] = dict(orbitals=o, r=r[::10].tolist(), D=(rho[::10]).tolist())   # D = 4 pi r^2 rho(r), electrons per bohr
    json.dump(dict(rows=rows, exceptions=exc, noble=noble, hf={Z: v['orbitals'] for Z, v in hfs.items()}), open(os.path.join(OUT, 'targets.json'), 'w'), indent=0)
    json.dump({Z: dict(r=v['r'], D=v['D']) for Z, v in hfs.items()}, open(os.path.join(OUT, 'hf_density.json'), 'w'))
    print('outermost <r> (bohr):', {cf[Z][0]: round(max(o['r_mean'] for o in hfs[Z]['orbitals']), 2) for Z in [1, 2, 3, 6, 10, 11, 18, 19, 26, 36, 54, 55, 86, 103]})

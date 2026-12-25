"""The counting level: which ordering of (n, l) - from which space - gives the real ground configurations.
Models (Z is the only per-element input in every one):
  fock     S3 (Fock 1935): levels n, all l < n degenerate; l rising within n (s first)  [the tie-break is a choice]
  twin     S3 doubled (two 600-cells, each point joined to its twin) with the poles raised: levels (k, sheet), l falling
           within a level - that is n + l, then n (Madelung 1936, Klechkowski 1951)
  tfl      Thomas-Fermi-Latter (Latter 1955): the one-electron levels in Z's own screened field, filled in order
and the reference: NIST's configurations."""
import json, os, numpy as np
from data import neutral_configs
from targets import fill, label, MADELUNG
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived')
FOCK = sorted([(n, l) for n in range(1, 9) for l in range(0, min(n, 4))], key=lambda t: (t[0], t[1]))
def tfl_order(Z, T):
    return [(s['n'], s['l']) for s in sorted(T[str(Z)], key=lambda s: s['E'])]
def first_l(cf):
    out = {}
    for Z in sorted(cf):
        for k in cf[Z][1]:
            l = 'spdf'.index(k[1]); out.setdefault(l, Z)
    return out
def closures(order, cap=lambda n, l: 2 * (2 * l + 1)):
    z = 0; out = []
    for n, l in order: z += cap(n, l); out.append((label(n, l), z))
    return out
if __name__ == '__main__':
    cf = neutral_configs(); T = json.load(open(os.path.join(D, 'tfl.json')))
    res = {}
    for name in ['fock', 'twin', 'tfl']:
        ok = []; bad = []; pred = {}
        for Z in sorted(cf):
            order = FOCK if name == 'fock' else MADELUNG if name == 'twin' else tfl_order(Z, T)
            p = fill(Z, order); pred[Z] = p
            (ok if p == cf[Z][1] else bad).append(Z)
        fl = first_l({Z: (None, pred[Z]) for Z in pred})
        # where the model's noble gases fall: every subshell full and the last filled is p (or 1s)
        res[name] = dict(right=len(ok), wrong=bad, first_l=fl)
        print(f"{name:5s}: {len(ok):3d} of {len(cf)} ground configurations exactly; first l = 1, 2, 3 at Z = {fl.get(1)}, {fl.get(2)}, {fl.get(3)}; wrong: {bad[:40]}{' ...' if len(bad) > 40 else ''}")
    fl = first_l(cf); print(f"real : first l = 1, 2, 3 at Z = {fl[1]}, {fl[2]}, {fl[3]}  (Fermi 1928 from Thomas-Fermi: 0.17 (2l+1)^3 = {[round(.17 * (2 * l + 1) ** 3, 1) for l in (1, 2, 3)]})")
    print('fock closures:', [z for lab, z in closures(FOCK[:12]) if lab[1] == 'p' or lab == '1s'][:6], ' twin (Madelung) closures at s:', [z for lab, z in closures(MADELUNG) if lab[1] == 's'][:8], ' at p:', [z for lab, z in closures(MADELUNG) if lab[1] == 'p'][:6])
    json.dump(res, open(os.path.join(D, 'counting.json'), 'w'), indent=1)

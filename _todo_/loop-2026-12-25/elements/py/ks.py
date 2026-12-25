"""The space an atom's own cloud makes, from Z alone: a spherical, spin-polarized Kohn-Sham atom with Slater exchange
(c/ks.c; no fitted number). Three tests: sizes against Hartree-Fock, ionization energies against NIST (energy of the cation
minus the atom), and which configuration has the lowest energy against NIST's ground states."""
import json, os, subprocess, sys, numpy as np
from multiprocessing import Pool
from data import neutral_configs, ionization, hf, load, SUB
from targets import MADELUNG, fill, label
HERE = os.path.dirname(os.path.abspath(__file__)); POL = os.environ.get('POL', '1')   # 1: Hund's rule, all up first; 0: no spin polarisation
KS = os.path.join(HERE, '..', 'c', 'ks'); D = os.path.join(HERE, '..', 'derived')
def spins(conf):
    """subshell -> (up, down), Hund's rule: up first"""
    out = []
    for lab, q in conf.items():
        n, l = int(lab[0]), 'spdf'.index(lab[1]); up = q / 2 if POL == '0' else min(q, 2 * l + 1); out.append((n, l, up, q - up))
    return out
def run(Z, conf, dens=False):
    orbs = spins(conf); txt = f"{Z} {len(orbs)}\n" + "\n".join(f"{n} {l} {u} {d}" for n, l, u, d in orbs) + "\n"
    p = subprocess.run([KS], input=txt, capture_output=True, text=True, env={**os.environ, **({'DENS': '1'} if dens else {})})
    res = dict(orb=[], E=None, d=[])
    for line in p.stdout.split('\n'):
        w = line.split()
        if not w: continue
        if w[0] == 'orb':
            n, l, u, dn = int(w[1]), int(w[2]), float(w[3]), float(w[4]); e = (float(w[5]), float(w[6])); rm = (float(w[7]), float(w[8]))
            q = u + dn; res['orb'].append(dict(n=n, l=l, up=u, down=dn, eps=(u * e[0] + dn * e[1]) / q if q else e[0], eps_top=e[0] if u >= dn else e[1], r_mean=(u * rm[0] + dn * rm[1]) / q if q else rm[0]))
        elif w[0] == 'E': res['E'] = float(w[1])
        elif w[0] == 'd': res['d'].append((float(w[1]), float(w[2])))
    return res
def ion_conf(Z, charge):
    m, c = load('elements-configurations')
    for i in range(m['rows']):
        if int(c['Z'][i]) == Z and int(c['charge'][i]) == charge: return {s: int(c[s][i]) for s in SUB if c[s][i] > 0}
def candidates(Z):
    M = fill(Z, MADELUNG); labs = [label(n, l) for n, l in MADELUNG]; p = max(labs.index(k) for k in M)
    win = [labs[i] for i in range(max(0, p - 2), min(len(labs), p + 2))]; cap = lambda s: 2 * (2 * 'spdf'.index(s[1]) + 1)
    out = [M]
    for a in win:
        for b in win:
            if a == b: continue
            for k in (1, 2):
                if M.get(a, 0) >= k and M.get(b, 0) + k <= cap(b):
                    c = dict(M); c[a] -= k; c[b] = c.get(b, 0) + k; c = {s: v for s, v in c.items() if v > 0}
                    if c not in out: out.append(c)
    return out
def task(args):
    kind, Z = args
    if kind == 'size':
        H = hf()[Z]; conf = {label(n, l): int(round(e)) for n, l, e, *_ in H if e > 0}; r = run(Z, conf)
        return kind, Z, dict(conf=conf, orb=r['orb'], E=r['E'])
    if kind == 'ie':
        a, b = neutral_configs()[Z][1], ion_conf(Z, 1)
        if b is None: return kind, Z, None
        Ea, Eb = run(Z, a)['E'], run(Z, b)['E']; return kind, Z, dict(E0=Ea, E1=Eb, ie=(Eb - Ea) * 27.211386)
    if kind == 'conf':
        res = [(run(Z, c)['E'], c) for c in candidates(Z)]; res.sort(key=lambda t: t[0])
        return kind, Z, dict(best=res[0][1], E=res[0][0], all=[(e, c) for e, c in res[:6]])
if __name__ == '__main__':
    kinds = sys.argv[1:] or ['size', 'ie', 'conf']
    jobs = [(k, Z) for k in kinds for Z in (range(1, 104) if k == 'size' else range(1, 109))]
    out = {}
    with Pool(11) as p:
        for k, Z, v in p.imap_unordered(task, jobs): out.setdefault(k, {})[Z] = v
    for k in out: json.dump(out[k], open(os.path.join(D, f'ks_{k}{"_pol0" if POL == "0" else ""}.json'), 'w'))
    print('done', {k: len(v) for k, v in out.items()})

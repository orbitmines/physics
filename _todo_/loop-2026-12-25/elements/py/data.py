"""Read the borrowed element catalogues exactly as `npx ray data` writes them: data/<id>/meta.json + field.f32
(columns of float32, one after another)."""
import json, os, numpy as np
from math import factorial
HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.environ.get('ELEM_DATA', os.path.join(HERE, '..', 'data'))
SUB = ["1s","2s","2p","3s","3p","4s","3d","4p","5s","4d","5p","6s","4f","5d","6p","7s","5f","6d","7p"]

def load(id):
    m = json.load(open(os.path.join(DATA, id, 'meta.json')))
    a = np.fromfile(os.path.join(DATA, id, 'field.f32'), dtype=np.float32)
    n = m['rows']; cols = {c: a[i*n:(i+1)*n].astype(float) for i, c in enumerate(m['columns'])}
    return m, cols

def neutral_configs():
    m, c = load('elements-configurations')
    out = {}
    for i in range(m['rows']):
        if c['charge'][i] == 0:
            out[int(c['Z'][i])] = (m['names'][i].split()[0], {s: int(c[s][i]) for s in SUB if c[s][i] > 0})
    return out

def ionization():
    m, c = load('elements-ionization')
    out = {}
    for i in range(m['rows']):
        out[(int(c['Z'][i]), int(c['charge'][i]))] = (c['energy'][i], int(c['kind'][i]))
    return out

def hf():
    """{Z: [(n, l, electrons, energy, [(m, zeta, coef), ...]), ...]}"""
    mo, o = load('elements-hf-orbitals'); mb, b = load('elements-hf-basis')
    orbs = {}
    for i in range(mo['rows']):
        orbs.setdefault(int(o['Z'][i]), []).append([int(o['n'][i]), int(o['l'][i]), o['electrons'][i], o['energy'][i], []])
    key = {(Z, n, l): k for Z, L in orbs.items() for k, (n, l, *_ ) in enumerate(L)}
    for i in range(mb['rows']):
        Z, n, l = int(b['Z'][i]), int(b['n'][i]), int(b['l'][i])
        orbs[Z][key[(Z, n, l)]][4].append((int(b['m'][i]), b['zeta'][i], b['coefficient'][i]))
    return orbs

def radial(basis, r):
    """R(r) of one orbital, normalised Slater functions"""
    R = np.zeros_like(r)
    for m, z, c in basis:
        R += c * (2*z)**(m+0.5) / np.sqrt(factorial(2*m)) * r**(m-1) * np.exp(-z*r)
    return R

def symbols():
    return {Z: s for Z, (s, _) in neutral_configs().items()}

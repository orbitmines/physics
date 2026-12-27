"""§28: of the 4095 unions of Hopf fibrations (py/order6.py), the ones with no wrong end, best first (derived/hopf_ok.json)."""
import json, os, numpy as np, contextlib, io
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'derived')
src = open(os.path.join(H, 'order6.py')).read().split("out = {}")[0].replace("os.path.abspath(__file__)", repr(os.path.join(H, 'order6.py')))
with contextlib.redirect_stdout(io.StringIO()): exec(src)
rows = []
for L in range(64):
    for R in range(64):
        left = [a for a in range(6) if L >> a & 1]; right = [a for a in range(6) if R >> a & 1]
        if not left and not right: continue
        A = cay(left, right); rows.append(dict(left=left, right=right, degree=int(A.sum(1).max()), one=score(A), twin=score(twin(A))))
res = {}
for w in ('one', 'twin'):
    ok = sorted([r for r in rows if r[w]['wrong'] == 0], key=lambda r: (-r[w]['mad'], -r[w]['noble'])); res[w] = dict(n=len(ok), best=ok[:6])
    print(w, 'with no wrong end:', len(ok)); [print('  ', r['left'], r['right'], 'deg', r['degree'], r[w]) for r in ok[:4]]
json.dump(res, open(os.path.join(D, 'hopf_ok.json'), 'w'), indent=0)

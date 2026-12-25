"""§27: number-free weightings of the class joins (a weight per class that is a function of the class itself, no number chosen):
does any order the blocks so that all seven noble gases come out on one sheet? Appends 'forms' to derived/classes.json."""
import json, os, numpy as np, contextlib, io
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'derived')
with contextlib.redirect_stdout(io.StringIO()): exec(open(os.path.join(H, 'classes.py')).read().split("res = []")[0])
cvals = [v for v in vals if v != 1.0]; size = {v: len(cls[v]) for v in vals}
th = {v: float(np.arccos(np.clip(v, -1, 1))) for v in cvals}; chord = {v: 2 * np.sin(th[v] / 2) for v in cvals}
ordr = {v: int(names[v].split('ord')[1].split('/')[0]) for v in cvals}
forms = {'1': lambda v: 1, '1/|class|': lambda v: 1 / size[v], 'real part': lambda v: v, 'angle': lambda v: th[v], '1/angle': lambda v: 1 / th[v],
         'chord': lambda v: chord[v], '1/chord': lambda v: 1 / chord[v], '1/chord^2': lambda v: 1 / chord[v] ** 2, '1/chord^3': lambda v: 1 / chord[v] ** 3,
         'order': lambda v: ordr[v], '1/order': lambda v: 1 / ordr[v], 'cos(angle)^2': lambda v: v * v, '-log chord': lambda v: -np.log(chord[v])}
out = json.load(open(os.path.join(D, 'classes.json'))); res = {}
for nm, f in forms.items():
    for nearest in (None, 3, 4, 5):
        use = cvals if nearest is None else sorted(cvals, reverse=True)[:nearest]
        lam = [sum(f(v) * ev[v][b] for v in use) for b in range(len(blocks))]
        lv, cum = read_order(lam); key = nm + ('' if nearest is None else f' (nearest {nearest} classes)')
        res[key] = dict(order=[[lab[b] for b in g] for _, g in lv], cum=cum, noble=sum(c in cum for c in NOBLE), wrong=sum(c not in MAD and c < 60 for c in cum))
for k, r in sorted(res.items(), key=lambda x: (-x[1]['noble'], x[1]['wrong'])):
    print(f"  noble {r['noble']}/7 wrong {r['wrong']}  {k:34s} {' | '.join(','.join(g) for g in r['order'])}")
out['forms'] = res; json.dump(out, open(os.path.join(D, 'classes.json'), 'w'), indent=0)

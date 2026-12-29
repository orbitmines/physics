import json, sys
sys.path.insert(0, '.')
from eq1 import EQ
from extra import X
L = json.load(open('/tmp/claude-1000/s/682900924797/scratchpad/laws.json'))
rows = []
AREA = {'electromagnetism':'electromagnetism','thermodynamics':'thermodynamics'}
missing = [l['id'] for l in L if l['id'] not in EQ]
assert not missing, missing
for l in L:
    g, x, x2 = EQ[l['id']]
    k = l['known']
    st = {t: (k[t]['state'] if t in k else 'not run') for t in ['G','XOR','XOR+XOR']}
    says = {t: k[t]['says'] for t in k}
    world = l['physics'] + (f" ({l['ref']})" if l.get('ref') else '')
    rows.append(dict(area=l['area'], id=l['id'], name=l['name'], world=world, cells=[g, x, x2], state=[st['G'], st['XOR'], st['XOR+XOR']], says=[says.get('G',''), says.get('XOR',''), says.get('XOR+XOR','')]))
for (a, n, w, g, x, x2) in X:
    rows.append(dict(area=a, id='', name=n, world=w, cells=[g, x, x2], state=['idea','idea','idea'], says=['','','']))
order = ['standard model','particles','nuclear','atoms','chemistry','electromagnetism','optics','quantum','quantum information','gravity','cosmology','astrophysics','beyond','relativity','mechanics','conservation','symmetries','thermodynamics','matter','constants','consistency']
areas = sorted({r['area'] for r in rows}, key=lambda a: order.index(a) if a in order else 99)
assert all(a in order for a in areas), areas
rows.sort(key=lambda r: order.index(r['area']))
ts = "/** Physics against the three theories (generated from the editor's laws list, session/Laws.ts, plus ideas the list has no test for).\n * cells: what it probably is in G, G^XOR, G^XOR^2 ('' = as the theory before, '-' = nothing there); state: the law's last recorded verdict, or 'idea'. */\n"
ts += "export type MatrixRow = { area: string, id: string, name: string, world: string, cells: [string, string, string], state: [string, string, string], says: [string, string, string] }\n"
ts += "export const MATRIX: MatrixRow[] = " + json.dumps(rows, ensure_ascii=False, indent=1) + "\n"
open('/home/fadi/Desktop/orbitmines/orbitmines.com/orbitmines.com/src/routes/PhysicsMatrix.ts','w').write(ts)
print(len(rows), 'rows,', len(areas), 'areas')

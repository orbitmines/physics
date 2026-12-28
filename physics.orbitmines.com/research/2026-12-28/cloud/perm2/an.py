import json, glob, os
rows = {}
for f in sorted(glob.glob('*.json')):
    th, e = os.path.basename(f)[:-5].rsplit('_e', 1); d = json.load(open(f)); s = {r[0]: r for r in d['series']}
    q0, qe = s[0][4], s[max(s)][4]
    jl = sum(s[t][7] for t in s if t >= 100) / len([t for t in s if t >= 100])
    qin = [round(s[t][5]) for t in (61, 80, 120, 159) if t in s]
    rows[(th, e)] = (round(jl), round(q0), round(s[61][4]) if 61 in s else None, round(qe), qin)
for (th, e), v in sorted(rows.items()): print(f'{th:8s} e{e:5s} jl(t>=100) {v[0]:5d}  q t0 {v[1]:6d} q t61 {v[2]} q end {v[3]:6d}  qin@61,80,120,159 {v[4]}')

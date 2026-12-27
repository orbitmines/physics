import json, glob, re
rows = []
for f in sorted(glob.glob('/tmp/claude-1000/s/682900924797/scratchpad/hyd/s24/E2F_*.json')):
    try: d = json.loads(open(f).read())
    except Exception: continue
    r = d['rows']; last = [x['pull'] for x in r[-3:]]
    rows.append((d['kind'], d['R'], d['bs'], r[-1]['t'], last, r[-1]['plus']))
for k, R, bs, t, last, plus in sorted(rows, key=lambda x: (x[0], x[1], x[2])):
    print(f'{k:7} R {R:4} b {bs:5} to t{t}: last three windows {" ".join(f"{x:+.5f}" for x in last)} | closed + {plus} | pull x R^2 {last[-1] * R * R:+.4f}')

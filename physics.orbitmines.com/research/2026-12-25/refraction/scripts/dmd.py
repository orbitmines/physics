# theorem-by-theorem diff of two derivations/G.md: a stand flipped, and the numbers in each section that moved (largest relative change)
import re, sys
def sections(p):
    out, cur = {}, None
    for line in open(p):
        if line.startswith('## '):
            cur = line[3:].strip(); name = cur.replace(' (does not stand)', ''); out[name] = {'stands': '(does not stand)' not in cur, 'nums': []}; key = name
        elif cur: out[key]['nums'] += [float(x) for x in re.findall(r'(?<![\w.])[-+]?\d*\.?\d+(?:e[-+]?\d+)?', line)]
    return out
a, b = sections(sys.argv[1]), sections(sys.argv[2])
for k in a:
    if k not in b: print(f'{k}: gone'); continue
    x, y = a[k]['nums'], b[k]['nums']; flip = '' if a[k]['stands'] == b[k]['stands'] else (' STANDS -> DOES NOT' if a[k]['stands'] else ' DOES NOT -> STANDS')
    if len(x) != len(y): print(f'{k}:{flip} numbers {len(x)} -> {len(y)}'); continue
    ch = [(abs(v - u) / max(abs(u), 1e-12), u, v) for u, v in zip(x, y) if u != v]
    if ch or flip:
        ch.sort(reverse=True); top = ', '.join(f'{u:g} -> {v:g}' for _, u, v in ch[:4])
        print(f'{k}:{flip} {len(ch)} of {len(x)} numbers moved, most {ch[0][0]*100:.1f}%: {top}' if ch else f'{k}:{flip}')
for k in b:
    if k not in a: print(f'{k}: new')

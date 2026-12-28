import json, sys
o = json.load(open(sys.argv[1]))
def pull(k, a, z):
    tr, tw = o[k], o['twin']; i = [x['tick'] for x in tr].index(a); j = [x['tick'] for x in tr].index(z); b = len(tr[0]['pull']) - 1
    return (tr[j]['pull'][b] - tr[i]['pull'][b] - (tw[j]['pull'][0] - tw[i]['pull'][0])) / (z - a)
for k in o:
    if k != 'twin': print(k, ['%.3e' % pull(k, a, z) for a, z in [(60, 90), (90, 120)]])

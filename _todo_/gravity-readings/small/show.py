import json,sys,math
from collections import defaultdict
d=defaultdict(list)
for l in open(sys.argv[1]):
    r=json.loads(l)
    if 'what' not in r: d[r['p']].append(r)
def f(v):
    m=sum(v)/len(v);return m,math.sqrt(sum((x-m)**2 for x in v)/max(1,len(v)-1)/len(v))
B=range(1,8)
def col(p,q,b): return f([r[q][b]/r['n'][b] for r in d[p]])
print("runs",{p:len(v) for p,v in sorted(d.items())})
print("PULL toward the body, steps a tick a point (no body: whatever is left is noise)")
for p in sorted(d): print("  p %-6g"%p+" ".join("R%d %+.5f+-%.5f"%(b,*col(p,'pull',b)) for b in B))
for q,n in (('out','net rays outward a point'),('rho','rays a way'),('fol','folds a point'),('ali','share standing'),('den','points of space standing for a point')):
    print(n+" (body less no body)")
    for p in sorted(d):
        if p==0: print("  none  "+" ".join("%+.4f"%col(0,q,b)[0] for b in B));continue
        print("  p %-6g"%p+" ".join("%+.4f+-%.4f"%(col(p,q,b)[0]-col(0,q,b)[0],math.hypot(col(p,q,b)[1],col(0,q,b)[1])) for b in B))

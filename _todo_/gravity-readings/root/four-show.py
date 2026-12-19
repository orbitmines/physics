import json,math
from collections import defaultdict
d=defaultdict(list)
for l in open('every-4-axes.results.jsonl'):
    r=json.loads(l);d[r['n0']].append(r)
P=[]
for k in sorted(d):
    v=[x['pull'] for x in d[k]];m=sum(v)/len(v);e=math.sqrt(sum((x-m)**2 for x in v)/(len(v)-1)/len(v));n=sum(x['n'] for x in d[k])/len(v)
    print("stream %.4f pull %+.5f+-%.5f  per unit %s (%d)"%(n,m,e,"%.3f+-%.3f"%(m/n,e/n) if k else "-",len(v)));P.append((n,m,e)) if k else None
def fit(P):   # best A n^p with every point in, chi2
    best=[]
    for i in range(20,251):
        p=i/100;s=sum((n**p/e)**2 for n,m,e in P);A=sum(m*n**p/e**2 for n,m,e in P)/s;best.append((sum(((m-A*n**p)/e)**2 for n,m,e in P),p))
    return best
for name,Q in (("all",P),("weakest three",P[:3]),("weakest four",P[:4])):
    b=fit(Q);c,p=min(b);ok=[q for x,q in b if x<c+1];at=lambda z:[x for x,q in b if abs(q-z)<1e-9][0]
    print("%s: power %.2f (%.2f to %.2f), misfit %.1f; at 1/2 %.1f; at 1 %.1f"%(name,p,min(ok),max(ok),c,at(.5),at(1.)))

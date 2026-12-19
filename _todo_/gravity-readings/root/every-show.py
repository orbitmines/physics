import json,math
from collections import defaultdict
d=defaultdict(list)
for l in open('every.results.jsonl'):
    r=json.loads(l);d[r['W'],r['pm'],r['n0']].append(r)
def f(v):
    m=sum(v)/len(v);return m,math.sqrt(sum((x-m)**2 for x in v)/(len(v)-1)/len(v))
for e in sorted({k[:2] for k in d}):
    ks=sorted(k for k in d if k[:2]==e);z=d[ks[0]];print("\naxes %d, points %s  (%d seeds). no stream: rays a way %.4f, beat %.2f"%(*e,len(z),f([x['L'] for x in z])[0],f([x['osc'] or 0 for x in z])[0]))
    print("   stream      pull               majority per tick    spread, rms       share             pairs beyond empty   folds beyond empty")
    N=[f([x['n'] for x in d[k]])[0] for k in ks]; cols={}
    for q in('pull','major','rms','share','L','fold'):
        b,be=f([x[q] for x in z]) if q in('L','fold','rms') else (0,0)
        if q=='rms':cols[q]=[f([x[q] for x in d[k]]) for k in ks[1:]]
        else:cols[q]=[(f([x[q] for x in d[k]])[0]-b,math.hypot(f([x[q] for x in d[k]])[1],be)) for k in ks[1:]]
    for i,k in enumerate(ks[1:]):print("   %.4f "%N[i+1]+"".join("  %+.5f+-%.5f"%cols[q][i] for q in cols))
    out=[]
    for q,c in cols.items():   # power by weighted log fit, only points clear of nought by 2 errors
        p=[(math.log(N[i+1]),math.log(abs(m)),(m/er)**2) for i,(m,er) in enumerate(c) if abs(m)>2*er and er>0]
        if len(p)<2:out.append("%s: not clear"%q);continue
        W=sum(x[2] for x in p);mx=sum(x[0]*x[2] for x in p)/W;my=sum(x[1]*x[2] for x in p)/W;sx=sum(x[2]*(x[0]-mx)**2 for x in p)
        out.append("%s %.2f+-%.2f (%d)"%(q,sum(x[2]*(x[0]-mx)*(x[1]-my) for x in p)/sx,1/math.sqrt(sx),len(p)))
    print("   POWER of the stream: "+" | ".join(out));b=f([x['rms'] for x in z]);print("   spread with no stream at all %.5f+-%.5f"%b)

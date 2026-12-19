import json,collections,math
d=collections.defaultdict(list);F=collections.defaultdict(list);H=[];L=[]
for l in open('whole.results.jsonl'):
    r=json.loads(l)
    if 'out' in r:F[r['W']].append(r['out'])
    elif 'onb' in r:
        h,l=('ona','onb') if r['sa']>r['sb'] else ('onb','ona');w=[i for i,g in enumerate(r['gap']) if g>3];H.append(sum(r[h][i][0] for i in w)/len(w));L.append(sum(r[l][i][0] for i in w)/len(w));g=r['gap']
    else:d[r['n']].append(r['pull'])
def f(v):
    m=sum(v)/len(v);return m,math.sqrt(sum((x-m)**2 for x in v)/max(1,len(v)-1)/len(v))
if H:print("two bodies .1 and .05, %d runs: on the heavy %.5f±%.5f on the light %.5f±%.5f difference %+.5f±%.5f, last gap"%(len(H),*f(H),*f(L),*f([a-b for a,b in zip(H,L)])),["%.0f"%x for x in g])
P=[(n,*f(v)) for n,v in sorted(d.items())]
for n,m,e in P:print("stream %.4f pull %.5f±%.5f per n s %.3f±%.3f"%(n,m,e,m/n/.05,e/n/.05))
if len(P)>2:
    c=lambda p,Q:(lambda b:sum((m-b*n**p)**2/e**2 for n,m,e in Q))(sum(m*n**p/e**2 for n,m,e in Q)/sum(n**(2*p)/e**2 for n,m,e in Q))
    b=min(range(200),key=lambda p:c(p/100,P));ok=[p/100 for p in range(250) if c(p/100,P)<c(b/100,P)+1];print("power",b/100,ok[0],ok[-1],"misfit at 1 and 1/2: %.1f %.1f on %d"%(c(1,P),c(.5,P),len(P)-1))
for W in sorted(F):
    for i in range(len(F[W][0])):
        v=[o[i] for o in F[W]];S=[x['S'] for x in v];M=[x['M'] for x in v];u=v[0]['u'];print("W%d t %d: surplus a side %.1f±%.1f of %.0f sent, mean distance/t %+.2f | by distance/t, .1 steps:"%(W,u,*f(S),u*.1,sum(M)/sum(S)/u)," ".join("%.1f"%(sum(x['bins'][j] for x in v)/len(v)) for j in range(13)),len(v))

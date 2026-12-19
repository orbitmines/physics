import json,collections,math
T=collections.defaultdict(list);P=collections.defaultdict(list)
for l in open('thin.results.jsonl'):
    r=json.loads(l)
    if 'onb' in r:
        h,l=('ona','onb') if r['sa']>r['sb'] else ('onb','ona');w=range(int(r['d']>=8)+(r['d']>=20)*2,6);a=sum(r[h][i][0] for i in w)/len(w);b=sum(r[l][i][0] for i in w)/len(w);T[r['d'],max(r['sa'],r['sb'])].append((a,b,r['gap'][-1],r['merged']))
    else:P[r['s'],r['n']].append((r['pull'],r['edges']))
def f(v):
    v=list(v);m=sum(v)/len(v);return m,math.sqrt(sum((x-m)**2 for x in v)/(len(v)-1)/len(v))
for k,v in sorted(T.items()):
    s=k[1];print("gap %d sending %.3f and %.3f, %d runs | on heavy %.5f±%.5f light %.5f±%.5f | difference/mean %+.2f±%.2f | per s s %.2f | last gap %.1f merged a run %.1f"%(k[0],s,s/2,len(v),*f(x[0] for x in v),*f(x[1] for x in v),(lambda q,m:(q[0]/m,q[1]/m))(f(x[0]-x[1] for x in v),f((x[0]+x[1])/2 for x in v)[0])[0],(lambda q,m:q[1]/m)(f(x[0]-x[1] for x in v),f((x[0]+x[1])/2 for x in v)[0]),f((x[0]+x[1])/2 for x in v)[0]/s/s*2,f(x[2] for x in v)[0],f(x[3] for x in v)[0]))
for k,v in sorted(P.items()):
    m,e=f(x[0] for x in v);print("own %.4f stream %.4f pull %+.5f±%.5f per n s %.2f±%.2f edges %.4f"%(*k,m,e,m/k[0]/k[1],e/k[0]/k[1],f(x[1] for x in v)[0]))

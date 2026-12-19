import json,collections,math,sys
d=collections.defaultdict(list)
for l in open(sys.argv[1]):
    r=json.loads(l);d[r['W'],r['pm'],r['again'],r['n0']].append(r)
for g in sorted({k[:3] for k in d}):
    print("axes %d %s again %s"%g);pr=None
    for k in sorted(k for k in d if k[:3]==g):
        v=d[k];m=lambda q,i:sum(x[q][i] for x in v)/len(v)
        e=m('late',1);n=m('late',0)-e;print("   stream %.4f now %.5f | the other way (extra): early %.6f mid %.6f late %.6f | extra/stream %.3f%s | beat %.2f size %.2f %s"%(k[3],n,m('early',1),m('mid',1),e,e/n if n else 0,"  power %.2f"%(math.log(e/pr[1])/math.log(n/pr[0])) if pr and pr[1]>0 and e>0 else "",sum(x['osc'] for x in v)/len(v),sum(x['size'] for x in v)/len(v),{x['dead'] for x in v}-{''} or ''));pr=(n,e)

import json,collections,math,sys
d=collections.defaultdict(list);O=collections.defaultdict(list)
for l in open(sys.argv[1]):
    r=json.loads(l);k=(r['W'],r['pm'],r['n'],r['s'],r['mix'],r['g']);d[k].append(r['pull']);O[k].append((r['osc'],r['v'],r['size']))
f=lambda v:(sum(v)/len(v),math.sqrt(sum((x-sum(v)/len(v))**2 for x in v)/(len(v)-1)/len(v)))
for k in sorted(d,key=str):
    m,e=f(d[k]);m0,e0=f(d[k[:5]+(0,)]) if k[:5]+(0,) in d else (0,0);o=[sum(x[i] for x in O[k])/len(O[k]) for i in range(3)]
    print("W%d %-4s n %.3f s %.2f mix %.1f g %.4f | pull toward source %+.5f±%.5f | more than steady %+.5f±%.5f | pulse %.2f mean v %.3f size %.2f"%(*k,m,e,m-m0,math.hypot(e,e0),*o),len(d[k]))

import json,collections,math,sys
d=collections.defaultdict(list)
for l in open(sys.argv[1]):
    r=json.loads(l);d[(r['W'],r['pm'],r['n'],r['vm'],r['g'])].append((r['pull'],r['size']))
def f(v):
    m=sum(v)/len(v);return m,math.sqrt(sum((x-m)**2 for x in v)/max(1,len(v)-1)/len(v))
for k in sorted(d,key=str):print("W%d %-4s n %.2f vm %.1f g %.5f"%k,"| toward source %+.5f±%.5f | size %.3f (%d)"%(*f([x[0] for x in d[k]]),f([x[1] for x in d[k]])[0],len(d[k])))

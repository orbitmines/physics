# pull against direction: Newton in the closed box, for any separation
import json,sys,math,itertools
def box(r,N):
    a=3.0/N;u=[x/math.sqrt(sum(y*y for y in r)) for x in r];E=0
    for n in itertools.product(range(-3,4),repeat=3):
        d=[r[i]-n[i]*N for i in range(3)];q=math.sqrt(sum(x*x for x in d));E+=sum(x*y for x,y in zip(d,u))/q**3*(math.erfc(a*q)+2*a*q/math.sqrt(math.pi)*math.exp(-a*a*q*q))
    for m in itertools.product(range(-8,9),repeat=3):
        if m==(0,0,0):continue
        g=[2*math.pi*x/N for x in m];g2=sum(x*x for x in g);E+=4*math.pi*sum(x*y for x,y in zip(g,u))/g2*math.exp(-g2/4/a/a)*math.sin(sum(g[i]*r[i] for i in range(3)))/N**3
    return E
R=[]
for f in sys.argv[1:]:
    for l in open(f):
        r=json.loads(l)
        if 'folds' in r and r['N']==64 and r['p']==1 and r['s']==1 and r.get('tc')==.5:r.setdefault('d',[r['k']]*3);R.append(r)
for r in sorted(R,key=lambda r:(sorted(map(abs,r['d']))[0]/max(r['d']),sorted(r['d'])[1]/max(r['d']),sum(x*x for x in r['d']))):
    f=(r['folds'][0]+r['folds'][2])/2;e=math.hypot(r['folds'][1],r['folds'][3])/2;b=box(r['d'],64);print(r['d'],'R %.1f pull %+.5f±%.5f (one %+.5f other %+.5f) over Newton %.2f±%.2f'%(math.sqrt(sum(x*x for x in r['d'])),f,e,r['folds'][0],r['folds'][2],f/b,e/abs(b)))

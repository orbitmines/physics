import json,sys,math,itertools
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
# 4 pi x the field along (1,1,1) of a unit 1/r^2 source in a box closed on itself, an even background taking its flux up (Ewald sum): what Newton reads in such a box
def box(k,N):
    a=3.0/N;r=[k]*3;E=0
    for n in itertools.product(range(-3,4),repeat=3):
        d=[r[i]-n[i]*N for i in range(3)];q=math.sqrt(sum(x*x for x in d));E+=sum(d)/3**.5/q**3*(math.erfc(a*q)+2*a*q/math.sqrt(math.pi)*math.exp(-a*a*q*q))
    for m in itertools.product(range(-8,9),repeat=3):
        if m==(0,0,0):continue
        g=[2*math.pi*x/N for x in m];g2=sum(x*x for x in g);E+=4*math.pi*sum(g)/3**.5/g2*math.exp(-g2/4/a/a)*math.sin(sum(g[i]*r[i] for i in range(3)))/N**3
    return E
for p in(1,.5):
    for r in sorted((r for r in R if r['N']==48 and 'folds' in r and r['p']==p),key=lambda r:r['k']):
        f=(r['folds'][0]+r['folds'][2])/2;e=math.hypot(r['folds'][1],r['folds'][3])/2;b=box(r['k'],48);print('p %.2f k %2d r %4.1f pull %+.5f±%.5f  x r^2 %.3f  over Newton in this box %.3f±%.3f'%(p,r['k'],r['k']*3**.5,f,e,f*3*r['k']**2,f/b,e/abs(b)))
for r in R:
    if r.get('half'):
        H=r['half']
        for x,f in zip(r['r'],r['F']):
            on=sum(f[H-15:H])/15;off=sum(f[2*H-15:])/15;h=next((t for t in range(H) if f[t]-off>(on-off)/2),None);print('lit at 0: r %.1f (%.1f steps) goes from %.2f to %.2f, half of it at tick %s'%(x,x/3**.5,off,on,h),[round(y,1) for y in f[:H:3]])

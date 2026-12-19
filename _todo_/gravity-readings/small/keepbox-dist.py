import json,sys,math,re
src=open('keepbox-laws.py').read();exec(src[src.index('def box'):src.index('for p in(1,.5)')])
import itertools
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
for tc in sorted({r['tc'] for r in R if 'folds' in r},reverse=True):
    x=[];o=[]
    for r in sorted((r for r in R if r['tc']==tc and 'folds' in r),key=lambda r:r['k']):
        f=(r['folds'][0]+r['folds'][2])/2;e=math.hypot(r['folds'][1],r['folds'][3])/2;b=box(r['k'],r['N']);o.append('%.1f: %.5f±%.5f /Newton %.2f±%.2f'%(r['k']*3**.5,f,e,f/b,e/b));x.append((math.log(r['k']),math.log(max(f/b,1e-9)),b/ e*f/b if e else 1,r['k']))
    def fit(x):
        w=[q[2]**2 for q in x];s=sum(w);mx=sum(a*q[0] for a,q in zip(w,x))/s;my=sum(a*q[1] for a,q in zip(w,x))/s;d=sum(a*(q[0]-mx)**2 for a,q in zip(w,x));return -2+sum(a*(q[0]-mx)*(q[1]-my) for a,q in zip(w,x))/d,1/d**.5
    print('trade',tc,'| power of R, all: %.2f±%.2f, from R 10: %.2f±%.2f |'%(*fit(x),*fit([q for q in x if q[3]>=6])),' '.join(o))

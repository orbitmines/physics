import json,sys,math
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)];R=[r for r in R if 'folds' in r]
I={(r['turn'],r['gate'],r['em'],r['N'],r['k'],r['p'],r['s']):r for r in R}
for key in sorted(I):
    t,g,e,N,k,p,s=key
    if p<0:continue
    r=I[key];c=I.get((t,g,e,N,k,-1,s));out=[]
    for q in('folds','meets'):
        m=r[q]
        if c:v=m[2]-c[q][2];er=math.hypot(m[3],c[q][3])
        else:v,er=m[2],m[3]
        out.append("%s p on s %+.5f±%.5f (x r^2 %.3f)"%(q,v,er,v*3*k*k))
    print("%s gate %d em %s N %d k %2d p %.2f s %.2f |"%(['','G turn','keep  '][t],g,['own ','next'][e],N,k,p,s),' | '.join(out),'' if c else ' NO CONTROL','| raw s on p %+.5f'%r['folds'][0])

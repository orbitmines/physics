# spans-many.c: total outflow by shell for each number of bodies, and its power in that number against the row above, shell by shell. Wanted: 1/2 over a stretch of R that also grows as R.
import sys,json,glob,os,numpy as np
d={}
for a in sys.argv[1:]:
    for f in [a+'/'+x for x in sorted(os.listdir(a)) if x.endswith('.txt')]:
        if os.path.getsize(f):r=json.load(open(f));d[r['p'],r['N'],r.get('ball',os.path.basename(a)),r['many']]=r
g=None
for k in sorted(d):
    F=np.array(d[k]['F'])
    if k[:3]!=g:print(f"\nbrightness {k[0]}, box {k[1]}, set {k[2]}\nbodies  held  R: "+' '.join(f"{x:6.0f}" for x in F[:,0]));g=k[:3];q=None
    print(f"{k[3]:4d} {d[k]['held']:7.1f}     "+' '.join(f"{x:6.1f}" for x in F[:,1]))
    if q is not None:
        with np.errstate(all='ignore'):print("   power in number "+' '.join(f"{x:+6.2f}" for x in np.log(F[:,1]/q[1])/np.log(k[3]/q[0])))
    with np.errstate(all='ignore'):print("   power in R      "+' '.join(f"{x:+6.2f}" for x in np.gradient(np.log(F[:,1]),np.log(F[:,0]))))
    q=(k[3],F[:,1])

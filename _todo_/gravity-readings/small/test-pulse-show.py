# test-pulse.c: pull toward the ball of n bodies, less the same test bodies with no ball. + is toward.
import sys,glob,os,numpy as np
d={}
for f in glob.glob(sys.argv[1]+'/*.txt'):
    if os.path.getsize(f):d[tuple(map(int,f.split('/')[-1][:-4].split('_')))]=np.loadtxt(f)
Rs=(6,9,12);print("folds a tick toward the ball (spread), at R 6 / 9 / 12; 24 test bodies each")
for k in sorted({k[:3] for k in d}):
    rows=[]
    for n in (4,16,64):
        v=[]
        for s in (1,2):
            a,b=d.get((*k,n,s)),d.get((*k,0,s))
            if a is not None and b is not None:v.append(np.c_[a[:,0],a[:,1]-b[:,1]])
        if not v:continue
        v=np.vstack(v);rows.append((n,[(v[v[:,0]==R,1].mean(),v[v[:,0]==R,1].std(ddof=1)/(v[:,0]==R).sum()**.5) for R in Rs]))
    print(f"\ncreation asks {k[0]}, meet on landing {k[1]}, lines {'one by one' if k[2]==1 else 'all or none'}")
    for n,r in rows:print(f"  {n:3d} bodies  "+'   '.join(f"{m:+.5f} ({e:.5f}){'*' if abs(m)>3*e>0 else ' '}" for m,e in r))

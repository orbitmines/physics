# Is there more vacuum round a body, and how does it thin out? around.c, less the empty vacuum.
import sys,glob,numpy as np
d={tuple(f.split('/')[-1][3:-4].split('_')):np.loadtxt(f,skiprows=1) for f in glob.glob(sys.argv[1]+'/ar_*.txt')}
E0={k[0]:v[3:] .mean(0) for k,v in d.items() if float(k[2])==0}
for k in sorted(d,key=lambda k:(k[0],int(k[1]),float(k[2]))):
    if float(k[2])==0:continue
    v=d[k];print(f"\nways {'24' if k[0]=='102' else '48'}, box {k[1]}, brightness {k[2]}\n  R    rays a way   folds a line   created a line   created-folds   heading out x R^2")
    for r in v[1:]:
        if r[0]>int(k[1])/2-2:break
        n,f,c=r[1:4]-E0[k[0]][1:4];print(f"{int(r[0]):3d} {n:+.3e}   {f:+.3e}    {c:+.3e}      {c-f:+.3e}      {r[4]*r[0]**2:+.4f}")

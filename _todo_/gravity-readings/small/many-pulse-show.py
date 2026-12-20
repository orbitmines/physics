# many-pulse.c less the empty run: how does the far extra go with the number of bodies?
import sys,glob,numpy as np
d={tuple(map(int,f.split('/')[-1][:-4].split('_'))):np.loadtxt(f,skiprows=1) for f in glob.glob(sys.argv[1]+'/*.txt')}
e=d[0,1];C=sorted({k[0] for k in d if k[0]});R=range(8,18)
for nm,x in (("rays a way",lambda v:v[:,1]),("created less folds",lambda v:v[:,3]-v[:,2])):
    print(f"\n{nm}, extra x R^2, mean of R 8 to 17 (spread over 3 placings); power against half as many; R^2 law: R 13-17 over R 8-12");last=None
    for c in C:
        v=np.array([[(x(d[k])-x(e))[r]*r*r for r in R] for k in sorted(d) if k[0]==c]);m=v.mean(1);q=m.mean()
        print(f"  {c:4d} bodies {q:+.4f} ({m.std(ddof=1)/len(m)**.5:.4f})  power {'' if last is None else format(np.log2(q/last),'+.2f') if q*last>0 else 'sign':>5}  {v[:,5:].mean()/v[:,:5].mean():.2f}");last=q

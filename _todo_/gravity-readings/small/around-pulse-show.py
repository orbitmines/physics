# around-pulse.c less the same box with no body. Extra vacuum that goes as root(M)/R^2 would have: x R^2 level, same in both boxes, and power 1/2 in brightness.
import sys,glob,numpy as np
d={}
for f in glob.glob(sys.argv[1]+'/*.txt'):
    k=f.split('/')[-1][:-4].split('_')
    if __import__('os').path.getsize(f)==0:print('not finished',k);continue
    try:d[int(k[0]),int(k[1]),int(k[2]),int(k[4]),float(k[3])]=np.loadtxt(f,skiprows=1).reshape(-1,4)
    except Exception as e:print("not read",f,e)
R=[1,2,3,4,6,8,10,14,18,22]
for TR in (0,48):
  for G,PM in ((0,0),(0,1),(1,0),(1,1)):
    print(f"\n== creation asks the line {'as opened' if G else 'opened and landed'}, rays landing opposite {'meet' if PM else 'pass'}, turns {TR}")
    for what,c in (("rays a way",1),("created less folds a line",0)):
      print(f" {what}, extra x R^2      R: "+' '.join(f"{r:8d}" for r in R))
      for N in (24,48):
        e=d.get((N,G,PM,TR,0.));
        if e is None:continue
        prev={}
        for p in (.05,.1,.2,.4):
          v=d.get((N,G,PM,TR,p))
          if v is None:continue
          x=(v[:,1]-e[:,1]) if c else (v[:,3]-v[:,2])-(e[:,3]-e[:,2]);prev[p]=x
          print(f"   box {N} brightness {p:4}          "+' '.join(f"{x[r]*r*r:+8.4f}" if r<N/2 else ' '*8 for r in R))
        if .1 in prev and .4 in prev:
          q=[r for r in R if r<N/2];print("   power of brightness, .1 to .4  "+' '.join(f"{np.log(abs(prev[.4][r]/prev[.1][r]))/np.log(4):+8.2f}" if prev[.1][r]*prev[.4][r]>0 else "    sign" for r in q))

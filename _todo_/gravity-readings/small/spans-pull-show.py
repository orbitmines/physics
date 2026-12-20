import sys,os,numpy as np
d={tuple(x[:-4].split('_')):np.loadtxt(sys.argv[1]+'/'+x) for x in os.listdir(sys.argv[1]) if x.endswith('.txt')}
print("pull toward the ball, folds a tick, less the dark control (spread over 24 test bodies)");q=None
for n in ('8','32','110'):
    v=[np.c_[d['n'+n,s][:,0],d['n'+n,s][:,1]-d['n1dark',s][:,1]] for s in ('2','3') if ('n'+n,s) in d]
    if not v:continue
    v=np.vstack(v);m=[(v[v[:,0]==R,1].mean(),v[v[:,0]==R,1].std(ddof=1)/(v[:,0]==R).sum()**.5) for R in (6,10,14)]
    print(f"{n:>4s} bodies  "+'   '.join(f"R{R} {a:+.5f} ({e:.5f}), x R {a*R:+.4f}" for R,(a,e) in zip((6,10,14),m)))

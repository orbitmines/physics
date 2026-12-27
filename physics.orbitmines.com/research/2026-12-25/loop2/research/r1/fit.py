import json,glob,sys,numpy as np
from collections import defaultdict
# columns: t, rc, rs, jc, js, pc, ps, rho
def load(pat):
    g=defaultdict(list)
    for f in glob.glob(pat if '/' in pat else 'out/'+pat):
        try: d=json.load(open(f))
        except Exception: continue
        g[(d['level'],d['channel'],d['L'],d['m'])].append(np.array(d['out']))
    return g
def fit(t,y):
    # damped cosine A e^{-G t} cos(w t + p) + c ; grid over w, G
    best=None
    for w in np.linspace(0,1.5,151):
        for G in np.concatenate([np.linspace(0,0.2,81),np.linspace(0.2,2,37)]):
            e=np.exp(-G*t); X=np.stack([e*np.cos(w*t),e*np.sin(w*t)],1)
            c,res,_,_=np.linalg.lstsq(X,y,rcond=None); r=((X@c-y)**2).sum()
            if best is None or r<best[0]: best=(r,w,G,c)
    r,w,G,c=best; return w,G,1-r/((y-y.mean())**2).sum()
g=load(sys.argv[1] if len(sys.argv)>1 else '*.json')
for key in sorted(g):
    a=np.stack(g[key]); m=a.mean(0); se=a.std(0)/np.sqrt(len(a)); t=m[:,0]
    lv,ch,L,mm=key; k=2*np.pi*mm/L
    col=3 if ch=='head' else 1
    y=m[:,col]; n=min(len(t), 200)
    w,G,R2=fit(t[:n],y[:n])
    # zero crossing / ratio test
    print(f"{lv:5s} {ch:4s} L{L} m{mm} k={k:.3f} seeds={len(a)} amp0={y[0]:.3f} w={w:.3f} G={G:.4f} G/k2={G/k**2:.3f} R2={R2:.3f}  y[10,20,40]={y[10]:.3f},{y[20]:.3f},{y[min(40,len(y)-1)]:.3f} se={se[20,col]:.3f}")

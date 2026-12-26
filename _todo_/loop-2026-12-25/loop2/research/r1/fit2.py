import json,glob,sys,numpy as np
from collections import defaultdict
from scipy.optimize import curve_fit
def load(pat):
    g=defaultdict(list)
    for f in glob.glob(pat):
        try: d=json.load(open(f))
        except Exception: continue
        tag=f.split('/')[-1].split('_')[0]
        g[(tag,d['level'],d['channel'],d['L'],d['m'])].append(np.array(d['out']))
    return g
def model(t,A,G,w,p): return A*np.exp(-G*t)*np.cos(w*t+p)
def fit(t,y):
    best=None
    for w0 in [0.01,0.3,0.8,1.5,2.5]:
        for G0 in [0.003,0.03,0.3,1]:
            try:
                c,cov=curve_fit(model,t,y,p0=[y[0],G0,w0,0],bounds=([-10,0,0,-np.pi],[10,5,np.pi,np.pi]),maxfev=20000)
                r=((model(t,*c)-y)**2).sum()
                if best is None or r<best[0]: best=(r,c,np.sqrt(np.diag(cov)))
            except Exception: pass
    return best
COL={'head':3,'lit':1,'pol':7,'polj':9}
g=load(sys.argv[1])
for key in sorted(g, key=lambda k:(k[0],k[1],k[2],k[4]/k[3])):
    a=np.stack(g[key]); m=a.mean(0); t=m[:,0]; tag,lv,ch,L,mm=key; k=2*np.pi*mm/L; col=COL[ch]; y=m[:,col]
    # use the part above 5% of the start, at most 200 ticks
    n=len(y)
    if np.any(np.abs(y)<0.03*abs(y[0])): n=max(8,int(np.argmax(np.abs(y)<0.03*abs(y[0])))*2)
    n=min(n,len(y),200)
    r,c,e=fit(t[:n],y[:n])
    print(f"{tag:3s} {lv:5s} {ch:4s} L{L:3d} m{mm:2d} k={k:.3f} n={len(a)} G={c[1]:.4f}±{e[1]:.4f} w={c[2]:.3f}±{e[2]:.3f} G/k2={c[1]/k**2:.3f} w/k={c[2]/k:.3f} w/G={c[2]/max(c[1],1e-9):.2f}")

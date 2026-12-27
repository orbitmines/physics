import json, numpy as np, os
D='/tmp/claude-1000/s/682900924797/scratchpad/hyd/l2b/'
def q(fx, f):
    c=np.cumsum(fx); c=c/c[-1]; j=int(np.argmax(c>=f)); return j-1+(f-c[j-1])/(c[j]-c[j-1])
gr=lambda b,x1,x2: np.log((x2+np.hypot(x2,b))*(x1+np.hypot(x1,b))/b**2)
res={}
for b in [4,8,12,16]:
    f=D+f'a_{b}.json'
    if not os.path.exists(f) or not os.path.getsize(f): continue
    d=json.load(open(f)); S=np.array(d['rows']['src']); N=np.array(d['rows']['none']); w=d['wsum']
    ym=w['none'][1]/w['none'][0]; yr=np.sqrt(w['none'][2]/w['none'][0]-ym**2)
    print(f"b {b}: settle shell flux {d['settle'][-4:]}  pulse at x=0: y mean {ym:+.3f} (source at 0, so b_eff {-ym:.2f}) rms {yr:.2f}")
    for i,xp in enumerate(d['XPS']):
        fs, fn = S[:,i,0], N[:,i,0]
        qs=[q(fs,f)-q(fn,f) for f in (.05,.1,.25,.5)]
        qn=[q(fn,f) for f in (.05,.1,.25,.5)]
        dy=S[:,i,2].sum()/S[:,i,1].sum()-N[:,i,2].sum()/N[:,i,1].sum(); dz=S[:,i,3].sum()/S[:,i,1].sum()-N[:,i,3].sum()/N[:,i,1].sum()
        print(f"   plane x {xp:+.0f}: none q(.05,.1,.25,.5) = {' '.join('%.1f'%v for v in qn)} | shift {' '.join('%+.5f'%v for v in qs)} | arrivals {(fs.sum()-fn.sum())/fn.sum():+.3e} | dy {dy:+.5f} (toward source = +) dz {dz:+.5f} | GR shape {gr(b,20,xp)/gr(4,20,xp):.3f}")
        res[(b,xp)]=qs

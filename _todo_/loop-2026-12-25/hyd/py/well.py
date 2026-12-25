import json,numpy as np
from scipy.optimize import curve_fit
H='/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
X={t:json.load(open(H+f'exp_{t}.json')) for t in ['b0','b.02','b.1','b.5']}
d0=X['b0'];NB=d0['bin']['NB'];RM=d0['bin']['RM'];cnt=np.array(d0['bin']['cnt'])
r=(np.arange(NB)+.5)/NB*RM
edges=np.arange(0,RM+1e-9,0.4); cb=np.digitize(r,edges)-1; nc=len(edges)-1; rc=(edges[:-1]+edges[1:])/2
def coarse(v):
    o=np.zeros(nc);w=np.zeros(nc)
    for i in range(NB):
        if cnt[i]>0 and cb[i]<nc: o[cb[i]]+=v[i]*cnt[i]; w[cb[i]]+=cnt[i]
    return o/np.maximum(w,1e-12)
def net(d,s,t): a,b=d[s][str(t)]; return coarse(np.array(a)-np.array(b))
D=0.36; h=rc[1]-rc[0]
def Veff(d,s,t):
    f0,f1,f2=[net(d,s,tt) for tt in (t-1,t,t+1)]
    dt=(f2-f0)/2; u=rc*f1; lap=np.zeros_like(f1); lap[1:-1]=(u[2:]-2*u[1:-1]+u[:-2])/h**2/rc[1:-1]
    return -(dt-D*lap)/f1
out={}
for tag in ['b.02','b.1','b.5']:
    for s in ['p','m']:
        V=np.mean([Veff(X[tag],s,t)-Veff(X['b0'],s,t) for t in range(48,62)],axis=0)
        out[(tag,s)]=V
        print(tag,s,'V(r)=extra loss/tick:',' '.join(f'{x:.1f}:{y:+.4f}' for x,y in zip(rc[1:14],V[1:14])))
# fit the bright case, r in 0.6..5
for tag in ['b.1','b.5']:
  for s in ['p','m']:
    V=out[(tag,s)]; sel=(rc>0.5)&(rc<5)
    yuk=lambda x,g,L: g*np.exp(-x/L)/x
    try:
        (g,L),_=curve_fit(yuk,rc[sel],V[sel],p0=[.01,2]); res=np.sqrt(np.mean((yuk(rc[sel],g,L)-V[sel])**2))/np.sqrt(np.mean(V[sel]**2))
        pw=np.polyfit(np.log(rc[sel]),np.log(np.abs(V[sel])),1)
        print(tag,s,f'fit V = g e^(-r/l)/r: g={g:+.4f} steps/tick, l={L:.2f} steps, rel rms {res:.2f}; power law slope {pw[0]:.2f}')
    except Exception as e: print(tag,s,'fit failed',e)
# compare to steady held polarity profile
for tag in ['b.1','b.5']:
    a,b=X[tag]['base']['90']; a0,b0=X['b0']['base']['90']
    held=coarse(np.array(a)-np.array(b)-(np.array(a0)-np.array(b0))); tot=coarse(np.array(a)+np.array(b)-(np.array(a0)+np.array(b0)))
    sel=(rc>0.5)&(rc<5); pw=np.polyfit(rc[sel],np.log(np.abs(held[sel])*rc[sel]),1)
    print(tag,'held polarity decay e^(-r/l)/r with l =',f'{-1/pw[0]:.2f}','; V/held ratio by r', ' '.join(f'{x:.1f}:{y:.3f}' for x,y in zip(rc[1:12],(out[(tag,"p")]/held)[1:12])))
print('--- robustness of the r=1 dip to D, and alike-minus-opposite against held polarity')
for Dt in [0.28,0.36,0.44]:
    D=Dt
    for tag in ['b.1','b.5']:
        Vp=np.mean([Veff(X[tag],'p',t)-Veff(X['b0'],'p',t) for t in range(48,62)],axis=0)
        print(f' D={Dt} {tag} V_p at r 0.6,1.0,1.4: {Vp[1]:+.4f} {Vp[2]:+.4f} {Vp[3]:+.4f}')
D=0.36
for tag in ['b.1','b.5']:
    a,b=X[tag]['base']['90']; a0,b0=X['b0']['base']['90']
    held=coarse(np.array(a)-np.array(b)-(np.array(a0)-np.array(b0)))
    dV=out[(tag,'p')]-out[(tag,'m')]; sel=(rc>2.5)&(rc<6)
    c=np.sum(dV[sel]*held[sel])/np.sum(held[sel]**2)
    pw=np.polyfit(rc[sel],np.log(np.abs(dV[sel])*rc[sel]),1)
    print(tag,'alike-minus-opposite extra loss = c*held, c =',f'{c:.2f}/tick per unit held polarity; its own decay length {-1/pw[0]:.2f}; values',' '.join(f'{x:.1f}:{y:+.4f}' for x,y in zip(rc[6:14],dV[6:14])))

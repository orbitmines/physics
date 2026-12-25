# Labels a nucleus pattern on the 600-cell by hydrogen's (n, l, m): hyperspherical harmonics of S^3 (Fock's basis),
# degree n-1 = Gegenbauer C^{l+1}_{n-1-l}(w) sin^l(chi) Y_lm(theta, phi), w = cos chi the 4th axis.
import json,sys,numpy as np
from scipy.special import eval_gegenbauer, sph_harm
H='/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
X=np.array(json.load(open(H+'graphs.json'))['S3']['X'],float); X/=np.linalg.norm(X,axis=1)[:,None]
w=X[:,3]; chi=np.arccos(np.clip(w,-1,1)); r3=np.linalg.norm(X[:,:3],axis=1); th=np.arccos(np.clip(np.where(r3>1e-9,X[:,2]/np.maximum(r3,1e-12),1),-1,1)); ph=np.arctan2(X[:,1],X[:,0])
basis=[];lab=[]
for n in range(1,6):
    for l in range(n):
        for m in range(-l,l+1):
            Y=sph_harm(abs(m),l,ph,th); Yr=np.sqrt(2)*(Y.real if m>0 else Y.imag) if m!=0 else Y.real
            f=eval_gegenbauer(n-1-l,l+1,w)*np.sin(chi)**l*Yr; basis.append(f); lab.append((n,l,m))
B=np.array(basis).T; Q,R=np.linalg.qr(B)  # orthonormal on the 120 vertices, in (n,l,m) order (n first, so lower n is kept whole)
def label(x):
    c=Q.T@x; tot=np.sum(x**2) or 1; Wt={}
    for (n,l,m),cc in zip(lab,c): Wt[(n,l,m)]=cc*cc/tot
    byn={n:sum(v for k,v in Wt.items() if k[0]==n) for n in range(1,6)}; bynl={(n,l):sum(v for k,v in Wt.items() if k[:2]==(n,l)) for n in range(1,6) for l in range(n)}
    top=sorted(Wt.items(),key=lambda kv:-kv[1])[:3]
    return byn,bynl,top,1-sum(Wt.values())
for spec in sys.argv[1:]:
    tag,t=spec.split(':'); x=np.array(json.load(open(H+f'snap_{tag}.json'))['rows'][t]['v'])
    byn,bynl,top,rest=label(x)
    print(f'{tag} t{t} net {x.sum():8.1f} | by n: '+' '.join(f'{n}:{v:.2f}' for n,v in byn.items())+f' rest {rest:.2f} | top (n,l,m): '+', '.join(f'{k}:{v:.2f}' for k,v in top)+' | n>1 by l: '+' '.join(f'{k}:{v:.2f}' for k,v in bynl.items() if k[0]>1 and v>.02))

import numpy as np
from scipy.special import sph_harm
Y=lambda l,m,th,ph: sph_harm(m,l,ph,th)
def headings(count):
    half=round(count/2);out=[]
    for i in range(half):
        z=1-(i+.5)/half;a=i*np.pi*(3-np.sqrt(5));r=np.sqrt(1-z*z);out.append([r*np.cos(a),r*np.sin(a),z])
    out=np.array(out);return np.vstack([out,-out])
def ways(count,fine):
    e=headings(count)*fine; return np.sign(e)*np.round(np.abs(e)-1e-9)
def realY(l,m,th,ph):
    if m==0: return Y(l,0,th,ph).real
    if m>0: return np.sqrt(2)*(-1)**m*Y(l,m,th,ph).real
    return np.sqrt(2)*(-1)**m*Y(l,-m,th,ph).imag
for cnt,fine in [(48,2),(24,3),(48,1)]:
    w=ways(cnt,fine);u=w/np.linalg.norm(w,axis=1)[:,None]
    uniq=len({tuple(x) for x in w})
    th=np.arccos(np.clip(u[:,2],-1,1));ph=np.arctan2(u[:,1],u[:,0])
    L=[(l,m) for l in range(5) for m in range(-l,l+1)]
    M=np.array([realY(l,m,th,ph) for l,m in L])*np.sqrt(4*np.pi/len(u))
    Gm=M@M.T
    off=np.abs(Gm-np.diag(np.diag(Gm)))
    print(f'ways {cnt} fine {fine}: unique {uniq}, step lengths {sorted(set(np.round(np.linalg.norm(w,axis=1),2)))}')
    for l in range(5):
        idx=[i for i,(a,b) in enumerate(L) if a==l]
        print(f'   l={l} self-overlap per m', np.round(np.diag(Gm)[idx],2), ' max leak to other (l,m)', np.round(off[idx].max(),2))

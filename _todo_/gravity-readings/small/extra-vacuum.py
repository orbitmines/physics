# "There is more vacuum near mass." How much more, where, for the curves to be flat? Extra vacuum that itself pulls by how much of it lies inside R:
#   g = g_N + (1/R^2) integral K g_N^a r^-c r^2 dr,  one K for all galaxies. a = 1, c = 0: as many as arrive there. Against SPARC.
import numpy as np,json
D="../../../data/sparc-curves/";m=json.load(open(D+"meta.json"));a=np.fromfile(D+"field.f32",'<f4');n=m['rows'];k=len(m['columns'])
A=a.reshape(k,n).T if abs(a[:n]-np.round(a[:n])).max()==0 else a.reshape(n,k);c={s:A[:,i].astype(float) for i,s in enumerate(m['columns'])}
V2=lambda v:v*abs(v);R=c['R'];gN=(V2(c['Vgas'])+.5*V2(c['Vdisk'])+.7*V2(c['Vbul']))/np.maximum(R,1e-9);go=V2(c['Vobs'])/np.maximum(R,1e-9)   # (km/s)^2/kpc
ok=(c['Vobs']>0)&(c['e_Vobs']/np.maximum(c['Vobs'],1e-9)<.1)&(R>0)&(gN>0);gal=c['galaxy']
ids=[np.where((gal==i)&(R>0)&(gN>0))[0] for i in np.unique(gal)];ids=[i[np.argsort(R[i])] for i in ids if len(i)>2]
def shape(a,cc):
    e=np.zeros(n)
    for i in ids:
        r=R[i];f=gN[i]**a*r**(2-cc);e[i]=(f[0]*r[0]/2+np.concatenate([[0],np.cumsum(.5*(f[1:]+f[:-1])*np.diff(r))]))/r**2
    return e
use=np.zeros(n,bool)
for i in ids:use[i]=True
use&=ok;last=np.array([i[-1] for i in ids if ok[i[-1]]]);out=np.array([i[-1] for i in ids if ok[i[-1]] and gN[i[-1]]<.3*3700])
def fit(e):
    b=(9,0)
    for K in np.logspace(-8,8,1601):
        d=np.log10(go[use]/(gN[use]+K*e[use]));r=np.sqrt((d*d).mean())
        if r<b[0]:b=(r,K)
    r,K=b;d=np.log10(go[out]/(gN[out]+K*e[out]));return r,K,np.polyfit(np.log10(gN[out]*R[out]**2),d,1)[0]
print("radii",use.sum(),"galaxies",len(ids),"; Newton rms",f"{np.sqrt((np.log10(go/np.where(gN>0,gN,1))[use]**2).mean()):.3f}")
r,K,s=fit(np.where(gN>0,np.sqrt(np.abs(gN)),0));print(f"root of what arrives, as a pull: rms {r:.3f}, a0 {K*K*1e6/3.0857e19:.2e}, left over with mass {s:+.2f}")
print("\nextra vacuum ~ arriving^a / R^c, pulling by the amount inside R: rms dex (what is left over with mass at the outer radius, dex a dex)")
print("a \\ c "+''.join(f"{x:>15}" for x in (0,.5,1,1.5,2)))
for a_ in (0,.25,.5,.75,1,1.5,2):print(f"{a_:5} "+''.join(f"{r:8.3f}({s:+.2f})" for r,K,s in [fit(shape(a_,x)) for x in (0,.5,1,1.5,2)]),flush=True)

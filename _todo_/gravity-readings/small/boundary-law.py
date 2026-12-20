# What a body's boundary has to do for g = g_N (1 + a0/g). Put g = g_N + a0 q. Then the law IS  q^2 = x (1 - q), x = g_N/a0: ways lit by what arrives, only where dark (1 - q), lost only two at a time (q^2).
# With anything else lighting them at a share b of a0 (the vacuum's own rays): q^2 = (x + b)(1 - q), and what pulls is q(x) - q(0). How large may b be? Against SPARC, and the same for a loss one at a time, e q.
import numpy as np,json
def q(x,b=0.,e=0.):X=x+b;B=X+e;return (-B+np.sqrt(B*B+4*X))/2
x=10**np.linspace(-6,4,2001);g=(x+np.sqrt(x*x+4*x))/2
print("the same law: largest difference, as a share",abs((x+q(x))/g-1).max())
D="../../../data/sparc-curves/";m=json.load(open(D+"meta.json"));a=np.fromfile(D+"field.f32",'<f4');n=m['rows'];k=len(m['columns'])
A=a.reshape(k,n).T if abs(a[:n]-np.round(a[:n])).max()==0 else a.reshape(n,k);c={s:A[:,i].astype(float) for i,s in enumerate(m['columns'])}
kpc=3.0857e19;V2=lambda v:v*abs(v)*1e6;R=c['R']*kpc;ok=(c['Vobs']>0)&(c['e_Vobs']/np.maximum(c['Vobs'],1e-9)<.1)&(c['R']>0)
gN=(V2(c['Vgas'])+.5*V2(c['Vdisk'])+.7*V2(c['Vbul']))/R;go=V2(c['Vobs'])/R;ok&=gN>0;gN,go=gN[ok],go[ok];print("SPARC radii used",ok.sum(),"g_N/a0 from",f"{gN.min()/1.2e-10:.4f}","to",f"{gN.max()/1.2e-10:.0f}")
def rms(p):d=np.log10(go/p);return d.std(),np.median(d),np.sqrt((d*d).mean())
A0=10**np.linspace(-10.8,-8.8,201)
def best(f):
    r=[rms(f(gN,a))[2] for a in A0];i=int(np.argmin(r));return A0[i],r[i]
h=67.4e3/3.0857e22*2.998e8;aG=2/9*h*(1-.315)**.5
print(f"a0 as the chain gives it, 2/9 c H_Lambda: {aG:.3e}")
T=[("Newton",lambda g,a:g),("g = gN + a0 q  (the closing)",lambda g,a:g+a*q(g/a)),("g^2 = gN^2 + a0 gN (horizon, in quadrature)",lambda g,a:np.sqrt(g*g+a*g))]
for s,f in T:b=best(f);print(f"{s:46s} rms dex at that a0 {rms(f(gN,aG))[2]:.3f}; best a0 {b[0]:.2e} rms {b[1]:.3f}")
lo=gN<.1*1.2e-10
for w in ("b","e"):
    for b in (0,1e-4,1e-3,1e-2,.03,.1,.3,1,10):
        f=(lambda g,a:g+a*(q(g/a,b)-q(0.,b))) if w=="b" else (lambda g,a:g+a*q(g/a,0.,b))
        r=best(f);X=np.array([1e-3,1e-2]);e=f(X,1.)-X;print(f"{'lit by others' if w=='b' else 'lost one at a time'} {b:7.4f} a0: rms at the chain's a0 {rms(f(gN,aG))[2]:.3f}, best a0 {r[0]:.1e} {r[1]:.3f}; power of the extra pull at weak end {np.log10(e[1]/e[0]):.2f}")
H=h/2.998e8;yr=3.156e7
print("time a cloud or heading must last, 2c/g at g =",[f"{f} a0: {2*2.998e8/(f*1.2e-10)/yr/1e9:.0f} Gyr" for f in (1,.1)],"; age 13.8")

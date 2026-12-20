# How does the edge of the span move with the number of bodies? outflow = n F(R / n^a): the a that lays the runs on one curve. 1/2 is asked, 1/3 is a ball filled up.
import json,os,sys,io,contextlib,numpy as np
d={}
for a in sys.argv[1:]:
    for x in sorted(os.listdir(a)):
        if x.endswith('.txt'):r=json.load(open(a+'/'+x));d[r['p'],r['N'],r['many']]=(np.array(r['F']),r['held'],r['r2'])
def miss(runs,a):
    g=np.linspace(0,1,40);c=[]
    for n,(F,h,q) in runs:c.append((np.log(F[:,0]/n**a),np.log(F[:,1]/n)))
    lo=max(x[0][0] for x in c);hi=min(x[0][-1] for x in c)
    if hi-lo<.5:return 9
    t=lo+(hi-lo)*g;return np.array([np.interp(t,*x) for x in c]).std(0).mean()
for p,N,ns in ((.05,48,(32,64,110)),(.05,40,(4,8,16,32)),(.0125,40,(8,32,110))):
    runs=[(n,d[p,N,n]) for n in ns];A=np.linspace(0,.7,141);m=[miss(runs,a) for a in A];i=int(np.argmin(m))
    print(f"brightness {p}, box {N}, bodies {ns}: one curve best at a = {A[i]:.2f} (off {m[i]:.3f}); at 1/3 {miss(runs,1/3):.3f}, at 1/2 {miss(runs,.5):.3f}")
    print("   held a body "+' '.join(f"{v[1]/n:.1f}" for n,v in runs)+" ; root mean square distance "+' '.join(f"{v[2]**.5:.1f}" for n,v in runs)+" ; power of it in number "+' '.join(f"{np.log(b[1][2]/a[1][2])/2/np.log(b[0]/a[0]):.2f}" for a,b in zip(runs,runs[1:])))
with contextlib.redirect_stdout(io.StringIO()):exec(open('extra-vacuum.py').read())
Mb=np.ones(n)
for i in ids:Mb[i]=np.maximum.accumulate(gN[i]*R[i]**2)
r=np.maximum(R,1e-9)
def rms(g):e=np.log10(go[use]/g[use]);return np.sqrt((e*e).mean())
print("galaxies: extra = K M/R^2 (x/(1+x))^s, x = R/(L M^a), K and L free")
for a,s in ((1/3,1.),(1/3,1.45),(.5,1.),(.5,1.45)):
    b=min((rms(gN*(1+K*(lambda x:(x/(1+x))**s)(r/(L*(Mb/1e5)**a)))),K,L) for K in np.logspace(0,4,50) for L in np.logspace(-1,5,70));print(f"  edge mass^{a:.2f}, rising R^{s}: rms {b[0]:.3f} (K {b[1]:.0f}, L {b[2]:.0f} kpc)")

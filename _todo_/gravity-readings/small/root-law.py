# Can the heading a body sends answer as the ROOT of its brightness? The shuffled rules of keepways.c, NOT linearised, a lit layer at x=0 (chance s a way a tick), settled; power of the net heading in s by distance.
# make 1: the vacuum creates as in the rules. make 0: it does not (empty outside), where the NUMBER of rays does go as a root.
import numpy as np,travel
def run(n2,s,make,L=48,T=6000):
    o=travel.ways(n2);W=len(o);h=W//2;un=np.sqrt((o**2).sum(1).mean());r=travel.settle(W) if make else 0.
    pr={}
    for a in range(W):
        for q in range(a+1,W):pr.setdefault(tuple(o[a]+o[q]),[]).append((a,q))
    tr=np.array([(*x,*y) for l in pr.values() for i,x in enumerate(l) for y in l[i+1:] if not set(x)&set(y)])
    tr=tr[np.random.default_rng(0).permutation(len(tr))];A=np.full((W,L),r);sh=lambda v,k:np.roll(v,k)
    old=None
    for t in range(T):
        B=np.array([sh(A[d],o[d,0])*(1-A[W-1-d]) for d in range(W)])
        for x,y,e,f in tr:
            q=.5*(B[x]*B[y]*(1-B[e])*(1-B[f])-(1-B[x])*(1-B[y])*B[e]*B[f]);B[x]-=q;B[y]-=q;B[e]+=q;B[f]+=q
        if make:
            D=np.array([(1-B[d])*(1-B[W-1-d]) for d in range(h)]);Q=np.array([(1-sh(B[d],-o[d,0]))*(1-sh(B[W-1-d],o[d,0])) for d in range(h)])
            z=1-D*(1-Q);F=np.array([D[d]*Q[d]*np.prod(np.delete(z,d,0),0) for d in range(h)])
            for d in range(h):B[d]+=sh(F[d],o[d,0]);B[W-1-d]+=sh(F[d],-o[d,0])
        B[:,0]+=(1-B[:,0])*s;A=B
        if t%200==199:
            g=(o[:,0]/un)@A
            if old is not None and abs(g-old).max()<1e-7*abs(g).max():break
            old=g
    return g,A.sum(0)-W*r,t+1
if __name__=="__main__":
    at=[1,2,4,8,12,16]
    for n2,make in [(3,1),(102,1),(102,0)]:
        print(f"n2 {n2} vacuum {'makes rays' if make else 'empty'}; places {at}");p=None
        for s in [1e-6,1e-5,1e-4,1e-3,1e-2,.1,1.]:
            g,n,t=run(n2,s,make,T=1600 if not make else 3000)
            line=f"  s {s:.0e} ticks {t} heading "+" ".join(f"{g[i]:.2e}" for i in at)
            if p is not None:line+="  power "+" ".join(f"{np.log10(abs(g[i]/p[0][i])):.3f}" for i in at)+"  rays' power "+" ".join(f"{np.log10(abs(n[i]/p[1][i])):.2f}" for i in at[:4])
            print(line,flush=True);p=(g,n)

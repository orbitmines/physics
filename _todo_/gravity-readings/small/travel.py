# Does a disturbance TRAVEL in the heading-keeping vacuum, or only spread? The rules of keepways.c (blk 2), correlations shuffled out, linearised round the settled density:
# one matrix a wavelength, its eigenvalues e^(-g+iw) a tick. A mode that travels has w ~ k, one that spreads w = 0, g ~ k^2.
# args: share of the trades a tick (1 = all). Out: per set of ways rho, gam (how fast an excess of rays is made good, a tick), and per wavelength the slowest lengthwise heading mode.
import numpy as np,sys,itertools
share=float(sys.argv[1]) if __name__=="__main__" and len(sys.argv)>1 else 1.
rng=np.random.default_rng(1)
def ways(n2):
    if n2==102:
        u=[(1,1,0),(1,-1,0),(1,0,1),(1,0,-1),(0,1,1),(0,1,-1)]+[(1,0,0)]*2+[(0,1,0)]*2+[(0,0,1)]*2
        return np.array(u+[tuple(-x for x in a) for a in u[::-1]])
    m=int(n2**.5)+1;o=[a for a in itertools.product(range(-m,m+1),repeat=3) if sum(x*x for x in a)==n2];return np.array(o)
def settle(W):  # rays made = rays lost, per way: rho^2 = fire
    h=W//2
    def net(r):
        b=r*(1-r);D=(1-b)**2;T=1-(1-b)**2;return D*(1-T)*(1-D*T)**(h-1)-(r-b)
    lo,hi=1e-6,.9
    for _ in range(80):
        m=(lo+hi)/2
        if net(m)>0:lo=m
        else:hi=m
    return lo
def trades(o,b):
    W=len(o);s={}
    for a in range(W):
        for q in range(a+1,W):s.setdefault(tuple(o[a]+o[q]),[]).append((a,q))
    tr=[(x,y) for l in s.values() for x,y in itertools.combinations(l,2) if not set(x)&set(y)]
    n=len(tr);TR=max(1,int(round(share*n)));w=.5*b*(1-b)
    reps=12 if TR<3000 else 1;M=np.zeros((W,W))
    for _ in range(reps):
        P=np.eye(W)
        for i in rng.permutation(n)[:TR]:
            (x,y),(e,f)=tr[i];q=w*(P[x]+P[y]-P[e]-P[f]);P[x]-=q;P[y]-=q;P[e]+=q;P[f]+=q
        M+=P
    return M/reps,n
def step(o,r,tm,k):
    W=len(o);h=W//2;ph=np.exp(-1j*(o@k))          # value at x-d of a wave e^{ikx}
    S=np.zeros((W,W),complex)
    for d in range(W):S[d,d]+=(1-r)*ph[d];S[d,W-1-d]-=r
    b=r*(1-r);B=tm@S
    D=(1-b)**2;T=1-(1-b)**2;all_=(1-D*T)**(h-1);fire=D*(1-T)*all_
    dD=np.zeros((h,W),complex);dT=np.zeros((h,W),complex)
    for d in range(h):
        u=W-1-d;dD[d]=-(1-b)*(B[d]+B[u]);dT[d]=(1-b)*(np.conj(ph[d])*B[d]+np.conj(ph[u])*B[u])
    g=(dD*T+D*dT)/(1-D*T);G=g.sum(0);dF=dD*(1-T)*all_-D*all_*dT-fire*(G-g)
    L=B.copy()
    for d in range(W):L[d]+=ph[d]*dF[min(d,W-1-d)]
    return L
if __name__=="__main__":
    print("share",share)
    for n2 in [3,102,2,5,14,26,41,89]:
        o=ways(n2);W=len(o);r=settle(W);tm,n=trades(o,r*(1-r));v=np.sqrt((o**2).sum(1).mean())
        e0=np.linalg.eigvals(step(o,r,tm,np.zeros(3)));one=np.ones(W);L0=step(o,r,tm,np.zeros(3));gam=1-((one@L0@one)/W).real
        print(f"\nn2 {n2} ways {W} trades {n} rho {r:.4f} gam {gam:.4f} modes kept at k=0: {(abs(e0)>1-1e-6).sum()} step {v:.2f}")
        for lam in [8,16,32,64,128,256,1024]:
            q=2*np.pi/(lam*v);x=np.array([.267,.535,.802]);x/=np.linalg.norm(x)
            w,V=np.linalg.eig(step(o,r,tm,q*x));j=abs((o@x)@V)/np.linalg.norm(V,axis=0)/np.linalg.norm(o@x)
            c=[i for i in np.argsort(-abs(w)) if j[i]>.3][:2]
            print(f"  wave {lam:5d} steps: "+"  ".join(f"|l| {abs(w[i]):.5f} g/k2 {-np.log(abs(w[i]))/(q*v)**2:7.3f} speed {abs(np.angle(w[i]))/(q*v):.3f} (share {j[i]:.2f})" for i in c))

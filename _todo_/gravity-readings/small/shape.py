# Does a weak field change its own shape (confine, focus)? The settled shuffled rules of root-law.py: two lit layers together against the sum of each alone, off the empty vacuum.
# A field that confines itself has to differ from the sum. 24 ways; s the brightness of each.
import numpy as np,travel
def run(S,n2=102,L=48,T=1200):
    o=travel.ways(n2);W=len(o);h=W//2;r=travel.settle(W);sh=np.roll;pr={}
    for a in range(W):
        for q in range(a+1,W):pr.setdefault(tuple(o[a]+o[q]),[]).append((a,q))
    tr=np.array([(*x,*y) for l in pr.values() for i,x in enumerate(l) for y in l[i+1:] if not set(x)&set(y)]);tr=tr[np.random.default_rng(0).permutation(len(tr))]
    k=len(S);A=np.full((W,k,L),r);P=np.zeros((k,L))
    for i,s in enumerate(S):
        for x,v in s:P[i,x]=v
    for t in range(T):
        B=np.array([sh(A[d],o[d,0],1)*(1-A[W-1-d]) for d in range(W)])
        for x,y,e,f in tr:
            q=.5*(B[x]*B[y]*(1-B[e])*(1-B[f])-(1-B[x])*(1-B[y])*B[e]*B[f]);B[x]-=q;B[y]-=q;B[e]+=q;B[f]+=q
        D=(1-B[:h])*(1-B[::-1][:h]);Q=np.array([(1-sh(B[d],-o[d,0],1))*(1-sh(B[W-1-d],o[d,0],1)) for d in range(h)]);z=1-D*(1-Q)
        F=np.array([D[d]*Q[d]*np.prod(np.delete(z,d,0),0) for d in range(h)])
        for d in range(h):B[d]+=sh(F[d],o[d,0],1);B[W-1-d]+=sh(F[d],-o[d,0],1)
        A=B+(1-B)*P
    return np.tensordot(o[:,0]/np.sqrt((o**2).sum(1).mean()),A,1)
for s in (1e-5,1e-4,1e-3,1e-2):
    g=run([[(0,s)],[(10,s)],[(0,s),(10,s)]]);i=[2,4,6,8,13,16,20]
    d=g[2]-g[0]-g[1];print(f"brightness {s:.0e}: field up to {abs(g[2][i]).max():.1e}, both together less the sum, as a share of it: {abs(d[i]).max()/abs(g[2][i]).max():.1e}",flush=True)

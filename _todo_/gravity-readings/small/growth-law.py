# The vacuum's own growth round a lit layer: shuffled rules as root-law.py, and folds kept as Space.ray does (a meeting leaves a fold, a firing point hands all back, or makes a new point where it holds none).
# Does the growth that a body takes away go as the ROOT of its brightness? arg: s. Out: growth a tick by place. The new points are counted, their room is not put back into the box.
import numpy as np,travel,sys
def run(n2,s,L=48,T=1600):
    o=travel.ways(n2);W=len(o);h=W//2;r=travel.settle(W);sh=np.roll;pr={}
    for a in range(W):
        for q in range(a+1,W):pr.setdefault(tuple(o[a]+o[q]),[]).append((a,q))
    tr=np.array([(*x,*y) for l in pr.values() for i,x in enumerate(l) for y in l[i+1:] if not set(x)&set(y)]);tr=tr[np.random.default_rng(0).permutation(len(tr))]
    A=np.full((W,L),r);e0=np.full(L,.1)
    for t in range(T):
        no=np.prod([1-.5*(A[d]*sh(A[W-1-d],-o[d,0])) for d in range(W)],0)   # half of each meeting to each end
        B=np.array([sh(A[d],o[d,0])*(1-A[W-1-d]) for d in range(W)])
        for x,y,e,f in tr:
            q=.5*(B[x]*B[y]*(1-B[e])*(1-B[f])-(1-B[x])*(1-B[y])*B[e]*B[f]);B[x]-=q;B[y]-=q;B[e]+=q;B[f]+=q
        D=np.array([(1-B[d])*(1-B[W-1-d]) for d in range(h)]);Q=np.array([(1-sh(B[d],-o[d,0]))*(1-sh(B[W-1-d],o[d,0])) for d in range(h)]);z=1-D*(1-Q)
        F=np.array([D[d]*Q[d]*np.prod(np.delete(z,d,0),0) for d in range(h)]);c=np.prod(z,0)-np.prod(1-D,0)
        e0=e0*no;G=c*e0;e0=e0*(1-c)+c
        for d in range(h):B[d]+=sh(F[d],o[d,0]);B[W-1-d]+=sh(F[d],-o[d,0])
        B[:,0]+=(1-B[:,0])*s;A=B
    return G
if __name__=="__main__":print(sys.argv[1],sys.argv[2],*[repr(float(x)) for x in run(int(sys.argv[1]),float(sys.argv[2]))])

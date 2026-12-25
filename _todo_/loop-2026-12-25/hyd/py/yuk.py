import numpy as np
from scipy.linalg import eigh_tridiagonal
# -1/2 u'' + l(l+1)/(2r^2) u - e^{-r/L}/r u = E u  (a0 = 1, Ry = 1/2)
def levels(L,l,R=400,N=8000):
    r=np.linspace(R/N,R,N);h=r[1]-r[0]
    d=1/h**2+l*(l+1)/(2*r**2)-np.exp(-r/L)/r; e=-0.5/h**2*np.ones(N-1)
    w=eigh_tridiagonal(d,e,select='v',select_range=(-10,-1e-6))[0]; return w
def crit(n,l):
    k=n-l-1; lo,hi=0.3,200
    for _ in range(40):
        mid=np.sqrt(lo*hi); (hi:=mid) if len(levels(mid,l))>k else (lo:=mid)
        lo,hi=(lo,mid) if len(levels(mid,l))>k else (mid,hi)
    return hi
for n,l in [(1,0),(2,0),(2,1),(3,0),(3,1),(3,2),(4,0),(4,3)]:
    print(f'{n}{"spdf"[l]} binds when screening length > {crit(n,l):.2f} a0')
for L in [3,5,10,30]:
    print('L',L,{l:np.round(levels(L,l),4)[:4].tolist() for l in range(3)})

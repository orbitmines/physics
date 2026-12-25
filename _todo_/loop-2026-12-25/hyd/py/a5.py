import sys;sys.path.insert(0,'py');from load import *
from numpy.polynomial import laguerre
def zc(x,y):
    out=[]
    for i in range(1,len(y)):
        if np.sign(y[i])!=np.sign(y[i-1]): out.append(x[i-1]+(x[i]-x[i-1])*y[i-1]/(y[i-1]-y[i]))
    return np.round(out,2)
for lm in ['00','10','20']:
  t,r,G=load(lm); sel=(r>.9)&(r<9.5); rs=r[sel]
  for P in [6,10,20,40,60]:
    A=np.zeros((sel.sum(),P))
    for k,tt in enumerate(t): A[:,(-tt)%P]+=G[k,sel]
    U,s,Vt=np.linalg.svd(A,full_matrices=False)
    print(lm,'P',P,' '.join(f'm{i}:{list(zc(rs,U[:,i]))} ' for i in range(1,4)), 'sv',np.round(s[1:4]/s[0],3))
# hydrogen node radii in units of a0: R_n0
from scipy.special import eval_genlaguerre
x=np.linspace(1e-3,60,200000)
for n in [2,3,4]:
    for l in [0,1]:
        if n-l-1<1: continue
        y=eval_genlaguerre(n-l-1,2*l+1,2*x/n); print('hydrogen',n,l,'nodes/a0',zc(x,y), 'ratio to first', np.round(zc(x,y)/zc(x,y)[0],2))

import json,glob,sys
SB=20
def me(x):
  m=sum(x)/len(x);return m,(sum((a-m)**2 for a in x)/len(x)/max(1,len(x)-1))**.5
def load(p):return [json.load(open(f)) for f in sorted(glob.glob(p))]
def rec(r,b,z=4):return sum(r['raw'][(b-1)*SB+k][z] for k in range(SB))/SB
def lsq(y,x):
  mx=sum(x)/len(x);my=sum(y)/len(y);a=sum((u-mx)*(v-my) for u,v in zip(x,y))/sum((u-mx)**2 for u in x);c=my-a*mx
  return a,c,sum((v-c-a*u)**2 for u,v in zip(x,y))
def fitn(y,rs):
  return min((lsq(y,[r**-(i/20) for r in rs])[2],i/20) for i in range(4,140))[1]
def report(name,R,lo,hi):
  rs=list(range(lo,hi+1));pts=R[0]['points']
  print('\n%s: %d points, %d seeds, box face at R %.1f'%(name,pts,len(R),R[0]['N']/2/3**.5))
  print('  record',' '.join('%d:%.3f(%.3f)'%((b,)+me([rec(r,b) for r in R])) for b in (4,6,8,10,12,14,16,18,20,22,24,26) if b<=hi+2))
  Y=[[rec(r,b) for b in rs] for r in R]
  n=me([fitn(y,rs) for y in Y]);a=me([lsq(y,[1/b for b in rs])[0] for y in Y])
  Rb=R[0]['N']*(3/4/3.14159265)**(1/3)/3**.5
  g=me([lsq(y,[1/b+b*b/2/Rb**3 for b in rs])[0] for y in Y])
  mean=[sum(y[i] for y in Y)/len(Y) for i in range(len(rs))]
  sd=[me([y[i] for y in Y])[1] for i in range(len(rs))]
  def chi(f):
    w=[1/max(s,1e-9)**2 for s in sd];x=[f(b) for b in rs];W=sum(w);mx=sum(p*q for p,q in zip(w,x))/W;my=sum(p*q for p,q in zip(w,mean))/W
    A=sum(p*(q-mx)*(v-my) for p,q,v in zip(w,x,mean))/sum(p*(q-mx)**2 for p,q in zip(w,x));return sum(p*(v-my-A*(q-mx))**2 for p,q,v in zip(w,x,mean))/(len(rs)-2)
  import math
  print('  R%d-R%d: R^-n with n %.2f+-%.2f | 1/R strength %.2f+-%.2f, closed-box 1/R %.2f+-%.2f'%((lo,hi)+n+a+g))
  print('  misfit per point: 1/R %.1f, closed-box 1/R %.1f, 1/R^2 %.1f, exp(-R/3) %.1f, log R %.1f'%(chi(lambda b:1/b),chi(lambda b:1/b+b*b/2/Rb**3),chi(lambda b:1/b**2),chi(lambda b:math.exp(-b/3)),chi(lambda b:-math.log(b))))
if __name__=='__main__':
  report('keeps direction',load('page3/1_1_*.json'),8,24)
  report('keeps direction',load('page3/2_1_*.json'),11,24)
  report("current turn (control)",load('page3/1_0_*.json'),8,24)

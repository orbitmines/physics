from importlib import import_module; globals().update(vars(import_module("record-law")))
import math,random
def boot(R,lo,hi,z=4,B=400):
  rs=list(range(lo,hi+1));Y=[[rec(r,b,z) for b in rs] for r in R];rnd=random.Random(1);k=len(Y)
  forms={'1/R':lambda b:1/b,'1/R^2':lambda b:b**-2,'1/R^3':lambda b:b**-3,'exp(-R/3)':lambda b:math.exp(-b/3),'exp(-R/6)':lambda b:math.exp(-b/6)}
  ns=[];win={f:0 for f in forms}
  for _ in range(B):
    s=[Y[rnd.randrange(k)] for _ in range(k)];m=[sum(y[i] for y in s)/k for i in range(len(rs))];ns.append(fitn(m,rs))
    e={f:lsq(m,[g(b) for b in rs])[2] for f,g in forms.items()};win[min(e,key=e.get)]+=1
  ns.sort();m=[sum(y[i] for y in Y)/k for i in range(len(rs))]
  return fitn(m,rs),ns[int(.16*B)],ns[int(.84*B)],ns[int(.025*B)],ns[int(.975*B)],{f:round(100*v/B) for f,v in win.items()}
if __name__=='__main__':
  for br in(0,1):
    R=load(f'page4/{br}_*.json');print('\npoints',R[0]['points'],'seeds',len(R),'box face R %.1f'%(80/2/3**.5))
    print('  record above R21:',' '.join('%d:%+.3f(%.3f)'%((b,)+me([rec(r,b)-rec(r,21) for r in R])) for b in(3,4,5,6,7,8,9,10,12,14,16,18,20)))
    print('  folded above R21:',' '.join('%d:%+.3f(%.3f)'%((b,)+me([rec(r,b,0)-rec(r,21,0) for r in R])) for b in(3,4,5,6,7,8,9,10,12,14,16,18,20)))
    for lo in(6,8,10):
      n,a,b,c,d,w=boot(R,lo,21);print('  R%d-21: n %.2f, 68%% %.2f-%.2f, 95%% %.2f-%.2f; best form over resamples, %%: %s'%(lo,n,a,b,c,d,w))
    print('  slope x R^2 (Newton: level):',' '.join('%d-%d:%+.1f(%.1f)'%((p,q)+me([(rec(r,p)-rec(r,q))/(1/p-1/q) for r in R])) for p,q in((6,8),(8,10),(10,13),(13,17),(17,21))))

# IDEAS FOR THE ROTATION CURVES, PERMUTED. An idea = what is made near a mass x how long it lasts x how it pulls x whether it goes by what arrives (x) or by what is felt (g).
# Units: c = H = 1, so c H = 1 is the model's own scale (a_0 is 2/9 of it), and a step is l. A share s of ways lit on a place pulls c a tick: s/l. No constant is free. g_N = x = M/R^2.
# Wanted: weak end root of the mass and 1/R, Newton at the strong end, right size (within 10, the model's counts), and no memory longer than the world's age.
import numpy as np
l=1e-61*1.2;R=np.logspace(-9,-3.5,300)          # c/H = 1: a galaxy is 1e-5 wide and weighs ~1e-12
cum=lambda f:np.concatenate([[0],np.cumsum(.5*(f[1:]+f[:-1])*np.diff(R))])
MAKE={ # chance a place a unit of time
 "the vacuum's growth":lambda x,M:np.ones_like(R),
 "growth held back by rays":lambda x,M:1/(1+x),
 "growth only where a ray is":lambda x,M:x*l,
 "growth only at the edge (x near 1)":lambda x,M:np.exp(-np.log(x)**2),
 "what arrives, lighting":lambda x,M:x,
 "meetings of two arriving rays":lambda x,M:x*x*l,
 "a ray meeting the vacuum's":lambda x,M:x*.2,
 "uneven arrival across a step":lambda x,M:l*abs(np.gradient(x,R)),
 "the body's own turning over R":lambda x,M:np.sqrt(x/R)}
LIFE={ # how long, from its make m
 "one tick":lambda m,x:l*np.ones_like(R),
 "a crossing R/c":lambda m,x:R.copy(),
 "till the next ray, 1/x":lambda m,x:1/x,
 "a turn round the mass":lambda m,x:np.sqrt(R/x),
 "the world's age":lambda m,x:np.ones_like(R),
 "till two meet":lambda m,x:np.sqrt(l/m)}          # s = sqrt(m l): s^2/l = m
def PULL(k,s,x,M):
 if k=="as rays do":return s/l
 if k=="by its slope":return abs(np.gradient(s,R))
 if k=="sending like a mass":return cum(s*R*R)*4*np.pi/(l*l)/R**2
 if k=="by swallowing space, as a flow's change":
  u=cum(s*R*R)/R**2/l;return abs(u*np.gradient(u,R))
 if k=="each ray pulls so many more times":return x*s
 if k=="each ray pulls so many more times, counted unsaturated":return x*s
PK=["as rays do","by its slope","sending like a mass","by swallowing space, as a flow's change","each ray pulls so many more times"]
def solve(mk,lf,pk,felt,M):
 x=M/R**2;g=x.copy();cap="saturates"
 for i in range(200 if felt else 1):
  y=g if felt else x;m=MAKE[mk](y,M);s=m*LIFE[lf](m,y)
  if pk!="each ray pulls so many more times":s=np.minimum(s,1)
  e=PULL(pk,s,x,M);n=x+e
  if not felt:return n,m,LIFE[lf](m,x)
  n=np.exp(.6*np.log(g)+.4*np.log(np.clip(n,1e-300,1e300)))
  if abs(np.log(n/g)).max()<1e-9:break
  g=n
 return g,m,LIFE[lf](m,g)
def at(f,r):return np.exp(np.interp(np.log(r),np.log(R),np.log(np.maximum(f,1e-300))))
res=[]
with np.errstate(all='ignore'):
 for mk in MAKE:
  for lf in LIFE:
   for pk in PK:
    for felt in (0,1):
     M=1e-12;g,m,t=solve(mk,lf,pk,felt,M);g2,_,_=solve(mk,lf,pk,felt,4*M);r=2e-5   # x = .0025
     if not np.isfinite(g).all():continue
     x=M/r**2;pm=np.log(at(g2,r)/at(g,r))/np.log(4);pr=np.log(at(g,2*r)/at(g,r))/np.log(2);st=at(g,3e-9)/(M/9e-18)
     size=at(g,r)/np.sqrt(x*2/9*1);need=at(t,r)
     res.append((mk,lf,pk,felt,pm,pr,st,size,need))
ok=lambda r:(abs(r[4]-.5)<.07,abs(r[5]+1)<.12,abs(np.log(r[6]))<.05,.1<r[7]<10,r[8]<=1.0001)
print(len(res),"ideas worked out")
for n,nm in enumerate(["root of the mass","falls as 1/R","Newton when strong","right size","memory within the world's age"]):print(f"  {nm}: {sum(ok(r)[n] for r in res)}")
print("\nroot and 1/R both:")
for r in res:
 o=ok(r)
 if o[0] and o[1]:print(f"  {r[0]} | lasts {r[1]} | pulls {r[2]} | by {'what is felt' if r[3] else 'what arrives'}: mass^{r[4]:.2f} R^{r[5]:.2f}, strong/Newton {r[6]:.2g}, size {r[7]:.1e}, memory {r[8]*13.8:.2g} Gyr  -> {'PASS' if all(o) else 'fails: '+', '.join(a for a,b in zip(['','','strong','size','memory'],o) if a and not b)}")
json=__import__('json');json.dump([list(map(lambda v:v if isinstance(v,str) else float(v),r)) for r in res],open('ideas.results.json','w'))

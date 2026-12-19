# The 3 December argument (accelerating -> meets more outside rays -> accelerates more), checked in three parts. python3 recursion.py
import math, json, os, random
from collections import defaultdict
D=3; v=.2
def met(b,N=2000):   # isotropic rays at speed 1, a BALL going at b: rate met over rate at rest, and net push along the motion
    r=p=0
    for i in range(N):
        c=-1+(i+.5)*2/N; s=math.sqrt(1-2*b*c+b*b); r+=s/N; p+=s*(c-b)/N
    return r,p
print("1. THE WINDOW. excess met over a heading's life v/g, above what was met when it began")
print("   g        summed over the life   x g        A TICK     net push a tick")
for g in (1e-1,1e-2,1e-3,1e-4,1e-5):
    T=v/g; M=200; e=p=0
    for k in range(M):
        r,q=met(g*(k+.5)/M*T); e+=(r-1)/M; p+=q/M
    print("   %.0e    %-12.5g          %.5f   %.6f   %+.5f"%(g,e*T,e*T*g,e,p))
print("2. A POINT BODY BY THE RULES' OWN STEPS, 3 axes, rays .05 a way, stepping +x with chance b: rays met a tick")
random.seed(1); rho=.05; n=400000
for b in (0,.2,.5,.8):
    side=ahead=back=0
    for _ in range(n):
        m=random.random()<b
        side+=sum(random.random()<rho for _ in range(4))          # lands on the body's point, stepped or not: one point, density rho
        ahead+=(random.random()<rho)+(m and random.random()<rho)  # stepping: also the one it swaps places with
        back+=(not m) and random.random()<rho                     # stepping: the one behind only keeps up
    print("   b %.1f  side %.4f  ahead %.4f  behind %.4f  total %.4f  (a ball would give %.4f)"%(b,side/n,ahead/n,back/n,(side+ahead+back)/n,6*rho*met(b)[0]))
print("3. COMPOUNDING with the pull the exact runs give at each g (accel-growing-64: whole-point vacuum, 64 axes)")
here=os.path.dirname(os.path.abspath(__file__)); d=defaultdict(list)
for l in open(here+"/accel-growing-64.results.jsonl"):
    r=json.loads(l)
    if r['n']>0 and r['vm']>0: d[r['pm'],r['g']].append(r['pull'])
for pm in ("no","grow"):
    pts=[]
    for g in (0,.0005,.002):
        x=d[pm,g]; m=sum(x)/len(x); pts.append((g,m,math.sqrt(sum((y-m)**2 for y in x)/(len(x)-1)/len(x))))
    w=[1/e**2 for _,_,e in pts]; W=sum(w); gx=sum(a*q[0] for a,q in zip(w,pts))/W; gy=sum(a*q[1] for a,q in zip(w,pts))/W
    sx=sum(a*(q[0]-gx)**2 for a,q in zip(w,pts)); k=sum(a*(q[0]-gx)*(q[1]-gy) for a,q in zip(w,pts))/sx; ke=1/math.sqrt(sx)
    print("   points %-4s extra pull per unit of acceleration k = %+.3f +- %.3f ; compounded g = g_N/(1-k) = %.3f g_N, at every g_N"%(pm,k,ke,1/(1-k)))
print("4. THE EDGE, in three dimensions: growth a tick against rays a point as measured (made.results.jsonl), rays M/r^2, thinned by the flow they cause")
t=defaultdict(list)
for l in open(here+"/made.results.jsonl"):
    r=json.loads(l)
    if r['mix']>0: t[r['W'],r['n0']].append((r['n'],r['rate']))
for W in (16,64):
    q=sorted((sum(x[0] for x in z)/len(z),sum(x[1] for x in z)/len(z)) for (w,_),z in t.items() if w==W); H=q[0][1]; q=[(a,H-b) for a,b in q[1:]]
    if W==64: q=q[:4]
    pw=math.log(q[1][1]/q[0][1])/math.log(q[1][0]/q[0][0])
    def lost(n):
        if n<=q[0][0]: return q[0][1]*(n/q[0][0])**pw
        for (a,x),(b,y) in zip(q,q[1:]):
            if n<=b: return x*(y/x)**(math.log(n/a)/math.log(b/a))
        return q[-1][1]
    def run(M):
        re=math.sqrt(M/q[0][0]); dl=.002; r=re*.02; F=H*r**3/3; out=[]
        while r<re*300:
            u=F/r**2; n=M/r**2/(1+u); F+=lost(n)*r**3*dl; r*=1+dl; out.append((r,F/r**2))
        return re,out
    A=run(1e2); B=run(1e4)
    print("   axes %d, growth %.4f, weak-end power %.2f"%(W,H,pw))
    for f in (.1,.5,1,3,10,100):
        def at(R,f):
            re,o=R; return min(o,key=lambda z:abs(z[0]-f*re))
        (r,u),(r2,u2),(ra,ub)=at(A,f),at(B,f),at(A,f*1.1)
        print("     r/edge %-5g inflow falls as r^%.2f ; same r/edge, mass x100: inflow x%.2f, v^2 = r H u x%.1f (measured galaxies: x10)"%(f,math.log(ub/u)/math.log(ra/r),u2/u,r2*u2/(r*u)))

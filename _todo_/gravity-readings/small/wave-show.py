# exact waves (wave.c) against the shuffled ones (travel.py): heading left of the wave by tick, and the density it raises
import json,sys,numpy as np,travel,collections
G=collections.defaultdict(list)
for l in open(sys.argv[1]):
    r=json.loads(l);G[r['n2'],r['L'],r['amp'],r['share']].append(np.array(r['w']))
for (n2,L,a,sh),R in sorted(G.items()):
    w=np.mean(R,0);sp=np.std([x[:,0]/x[0,0] for x in R],0)/max(1,len(R)-1)**.5;o=travel.ways(n2);W=len(o);rho=travel.settle(W);travel.share=sh;tm,_=travel.trades(o,rho*(1-rho))
    un=np.sqrt((o**2).sum(1).mean());M=travel.step(o,rho,tm,np.array([2*np.pi/L,0,0]));x=o[:,0]/un+0j;g=[];d=[]
    n=(o[:,0]/un)@x
    for t in range(len(w)):g.append(((o[:,0]/un)@x/n).real);d.append(abs(x.sum()/n));x=M@x
    print(f"n2 {n2} ways {W} wave {L/un:.1f} steps, amp {a}, trades {sh}: density exact {w[-1,4]:.4f} shuffled {rho:.4f}")
    T=[t for t in [0,1,2,3,4,5,6,8,10,12,15,20,30,40,60,90,120] if t<len(w)]
    print("  tick    ",*[f"{t:6d}" for t in T]);print("  exact   ",*[f"{w[t,0]/w[0,0]:6.3f}" for t in T]);print("  noise   ",*[f"{sp[t]:6.3f}" for t in T]);print("  shuffled",*[f"{g[t]:6.3f}" for t in T]);print("  rays up ",*[f"{np.hypot(w[t,2],w[t,3])/w[0,0]:6.3f}" for t in T])
print("\nhow far it travels: ways, rho, gam, reach c/gam in steps")
for W in [24,144,1000,10**4,10**5,10**6,10**8,10**10,10**12]:
    lo,hi=-40.,-.1
    h=W//2
    def net(r):
        b=r*(1-r);D=np.exp(2*np.log1p(-b));T=-np.expm1(2*np.log1p(-b));return np.log(D*(1-T))+(h-1)*np.log1p(-D*T)-2*np.log(r)
    for _ in range(200):
        m=(lo+hi)/2
        if net(np.exp(m))>0:lo=m
        else:hi=m
    r=np.exp(lo);e=1e-4*r;f=lambda r:np.exp(net(r)+2*np.log(r))-r*r
    gam=-(f(r+e)-f(r-e))/(2*e);print(f"  {W:.0e} {r:.2e} {gam:.2e} {3**-.5/gam:.2e}")

# A KEPT amount n stands round a mass that draws (or gives) M a tick. Nothing made or lost outside, so what flows through a sphere is J = M/R^2, always.
# It moves as J = n^m |slope|^p and pulls as n^i |slope|^j. Solved on a grid of R (no power law put in), then the power in M and in R of the pull is read off. Wanted 1/2 and -1.
import numpy as np, itertools
R=np.logspace(0,7,14001);w=slice(4000,8000)              # read far from the body and far from the outer edge
def stand(M,m,p):
    J=M/R**2
    if p==0:n=J**(1/m);return n,abs(np.gradient(n,R))     # goes by itself, no slope needed
    n=np.zeros_like(R)                                    # n = 0 far away; n^(m/p) dn = J^(1/p) dR, inward
    f=J**(1/p);I=np.concatenate([np.cumsum((.5*(f[1:]+f[:-1])*np.diff(R))[::-1])[::-1],[0]])+(R[-1]*f[-1]/(2/p-1) if p<2 else 0)
    n=((m/p+1)*I)**(1/(m/p+1));s=np.where(n>0,f/np.maximum(n,1e-300)**(m/p),0);return n,s
H=(0,.5,1,1.5,2);hit=[];tot=0
for m,p in itertools.product(H,H):
    if m+p==0:continue
    a,b=stand(1.,m,p),stand(4.,m,p)
    for i,j in itertools.product(H,H):
        if i+j==0:continue
        tot+=1;g,h=a[0]**i*a[1]**j,b[0]**i*b[1]**j
        with np.errstate(all='ignore'):pm=np.median(np.log(h[w]/g[w]))/np.log(4);pr=np.polyfit(np.log(R[w]),np.log(g[w]),1)[0]
        if abs(pm-.5)<.02 and abs(pr+1)<.05:hit.append((m,p,i,j,pm,pr))
        if (m,p) in((0,1),(1,0)) and (i,j) in((1,0),(0,1)):print(f"  plain: moves as n^{m} slope^{p}, pulls as n^{i} slope^{j}: mass^{pm:.2f} R^{pr:.2f}")
print(f"{tot} ways worked out, root of the mass and 1/R: {len(hit)}")
for h in hit:print("  moves as n^%g slope^%g, pulls as n^%g slope^%g: mass^%.2f R^%.2f"%h,"  = the root of what flows" if abs(h[2]-h[0]/2)+abs(h[3]-h[1]/2)<1e-9 else "  OTHER")
# How long until it stands, for the one that needs no slope: moves two together, pulls one by one; a share n of places, step l: J = n^2, pull n c^2/l
c,yr=2.998e8,3.156e7
for l in (1.6e-35,1e-15,1.,9.46e15):
    g=1.2e-10;r=20*3.0857e19;n=g*l/c**2;print(f"  step {l:.1e} m: n {n:.1e} at a0, time to cross 20 kpc R/(n c) = {r/(n*c)/yr:.1e} yr")

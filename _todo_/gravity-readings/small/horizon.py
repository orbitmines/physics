# Does the reach c/gam of a travelling pull grow with the vacuum's own horizon c/H? Shuffled rules, uniform vacuum, any number of ways.
# Folds as Space.ray keeps them: a meeting leaves one fold at an end, a point that creates hands back ALL it holds, and where it holds none it makes a new point (growth).
# H = (points that fire a tick) x (share of those holding no fold). Firing taken as: at least one line lit (some), or the whole point dark (whole, as /2 is written). Folds independent of firing: shuffled.
import numpy as np
from scipy.optimize import brentq
def vac(W):
    h=W/2
    def parts(r):
        b=r*(1-r);lD=2*np.log1p(-b);D=np.exp(lD);T=-np.expm1(lD);return D,T,r*r
    def net(lr):
        r=np.exp(lr);D,T,m=parts(r);return np.log(D*(1-T))+(h-1)*np.log1p(-D*T)-np.log(m)
    r=np.exp(brentq(net,-60,-.2));f=lambda r:(lambda D,T,m:D*(1-T)*np.exp((h-1)*np.log1p(-D*T))-m)(*parts(r))
    e=1e-4*r;gam=-(f(r+e)-f(r-e))/(2*e);D,T,m=parts(r)
    none=np.exp(h*np.log1p(-D*T));some=none*(-np.expm1(h*np.log1p(-min(1-1e-12,D*(1-T)/(1-D*T)))));whole=np.exp(h*2*np.log1p(-r*(1-r)))
    meet=-np.expm1(h*np.log1p(-r*r))     # a fold lands on the point this tick
    H=[]
    for c in (some,whole):
        e0=c/(c+(1-c)*meet);H.append(c*(e0*(1-meet)))  # holding none: cleared by its own firing, kept while nothing meets
    return r,gam,some,whole,H
print("ways      rho      rays/pt  gam       H(some)   H(whole)  gam/H(some)  gam/H(whole)")
for W in [8,24,48,144,1000,10**4,10**6,10**9,10**12,10**18,10**24]:
    r,g,s,w,H=vac(W);print(f"{W:.0e} {r:.2e} {W*r:7.2f}  {g:.2e}  {H[0]:.2e}  {H[1]:.2e}  {g/H[0]:8.2f}  {g/H[1]:8.2f}")

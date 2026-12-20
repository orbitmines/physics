# The spanning source's outflow: root of the mass and flat up to an outer edge E r_e (r_e = root(M/a0)), from there 1/R^2 again. How far out must E be for the galaxies? Matter as if round.
import io,contextlib,numpy as np
with contextlib.redirect_stdout(io.StringIO()):exec(open('extra-vacuum.py').read())
U=3.0857e19/1e6;Mb=np.ones(n)
for i in ids:Mb[i]=np.maximum.accumulate(gN[i]*R[i]**2)
def f(a,E):
    re=np.sqrt(Mb/(a*U));r=np.maximum(R,1e-9);return gN+a*U*re/r*np.minimum(1,E*re/r)
def rms(g):d=np.log10(go[use]/g[use]);return np.sqrt((d*d).mean())
x=(R/np.sqrt(Mb/(1.204e-10*U)))[use];print(f"radii measured reach {np.percentile(x,50):.1f} r_e in the middle, {np.percentile(x,95):.1f} for 95%, {x.max():.1f} at most")
for E in (.3,1,2,3,5,10,30,1e9):
    b=min((rms(f(a,E)),a) for a in np.logspace(-11,-8.5,101));print(f"edge at {E:8.3g} r_e: rms {b[0]:.3f} at a0 {b[1]:.1e}")

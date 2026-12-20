# The outflow of a spanning source grows with R up to a reach L, then stays: g = g_N (1 + K (1 - exp(-r/L))) round every bit of matter, the same K and L for all. Does that give the galaxies? Matter as if round.
import io,contextlib,numpy as np
with contextlib.redirect_stdout(io.StringIO()):exec(open('extra-vacuum.py').read())
def rms(g):d=np.log10(go[use]/g[use]);return np.sqrt((d*d).mean())
def left(g):d=np.log10(go[out]/g[out]);return np.polyfit(np.log10(gN[out]*R[out]**2),d,1)[0]
b=min((rms(gN*(1+K*(1-np.exp(-np.maximum(R,1e-9)/L)))),K,L) for K in np.logspace(-1,3,60) for L in np.logspace(-1,3,60))
print(f"one reach for all: rms {b[0]:.3f} at K {b[1]:.1f}, L {b[2]:.1f} kpc, left over with mass {left(gN*(1+b[1]*(1-np.exp(-np.maximum(R,1e-9)/b[2])))):+.2f} (closing .144-.149, Newton .517)")
Mb=np.zeros(n)
for i in ids:Mb[i]=np.maximum.accumulate(gN[i]*R[i]**2)
b=min((rms(gN*(1+np.maximum(R,1e-9)/(L*(np.maximum(Mb,1)/1e5)**q))),L,q) for L in np.logspace(-1,3,80) for q in np.linspace(-.5,1.5,41))
print(f"growing as R/L without end, L as mass^q: rms {b[0]:.3f} at q {b[2]:.2f}  -> what is asked of the distance at which the growth sets in")

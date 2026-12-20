# The ball of vacuum round a galaxy: edge r_e where what arrives is a0, outside it a level that falls as r_e/R. Against SPARC. And the size of the galaxy itself in place of r_e.
import io,contextlib,numpy as np
with contextlib.redirect_stdout(io.StringIO()):exec(open('extra-vacuum.py').read())
U=3.0857e19/1e6
def rms(g):d=np.log10(go[use]/g[use]);return np.sqrt((d*d).mean())
def left(g):d=np.log10(go[out]/g[out]);return np.polyfit(np.log10(gN[out]*R[out]**2),d,1)[0]
def level(a0,add):
    g=gN.copy()
    for i in ids:
        r=R[i];x=gN[i];M=np.maximum.accumulate(x*r*r);re=np.sqrt(M/a0)      # edge as the matter inside R has it
        if add=='own edge':                                                  # one edge a galaxy: outermost place where a0 arrives, else from its whole mass
            j=np.where(x>=a0)[0];re=np.full(len(r),r[j[-1]] if len(j) else np.sqrt(M[-1]/a0))
        l=a0*re/r;g[i]=np.where(r>re,np.maximum(x,l),x) if add=='outside only' else x+np.where(r>re,l,a0) if add!='everywhere' else x+l
    return g
for add in ('outside only','added, a0 inside','everywhere','own edge'):
    q=min((rms(level(a/1*U,add)),a) for a in np.logspace(-11,-9.3,69));print(f"level r_e/R, {add:18s}: rms {q[0]:.3f} at a0 {q[1]:.2e}, left over with mass {left(level(q[1]*U,add)):+.2f}; at the chain's 1.204e-10 {rms(level(1.204e-10*U,add)):.3f}")
e=np.zeros(n)
for i in ids:
    r=R[i];M=np.maximum.accumulate(gN[i]*r*r);e[i]=np.interp(M[-1]/2,M,r)/r
r_,K,s=fit(e);print(f"level (half-mass radius)/R, one constant: rms {r_:.3f}, left over with mass {s:+.2f}")
print("to compare: closing .144 at the chain's a0, g_N + root .149, Newton .517")

# The pulse's extra vacuum stands as S/R^2, S = the lines a body covers: S = area (1 - exp(-matter over it / s0)) (many-pulse.txt). Does a galaxy's covered area give its curve?
# g = g_N + K/R^2 integral S(r) dr, two constants K, s0 for all galaxies. Matter over a place from g_N r^2, as if round: rough for discs.
import io,contextlib,numpy as np
m=np.array([1,2,4,8,16,32,64,128,256]);y=np.array([.0168,.0336,.0683,.1303,.2441,.4371,.6908,.8987,.9691])
b=min(((np.log(y/(A*(1-np.exp(-m/n))))**2).mean()**.5,A,n) for A in np.linspace(.8,1.2,81) for n in np.linspace(30,90,121));print(f"many-pulse: {b[1]:.3f} (1 - exp(-n/{b[2]:.1f})), off by {100*(np.exp(b[0])-1):.1f}% ; lines through the ball each way about {np.pi*16:.0f}")
with contextlib.redirect_stdout(io.StringIO()):exec(open('extra-vacuum.py').read())
best=[]
for s0 in np.logspace(0,7,57):
    e=np.zeros(n)
    for i in ids:
        r=R[i];M=np.maximum.accumulate(gN[i]*r*r);dM=np.diff(M,prepend=0);rr=np.concatenate([[0],r]);dA=np.pi*(rr[1:]**2-rr[:-1]**2)
        S=np.cumsum(dA*(1-np.exp(-dM/dA/s0)));e[i]=np.concatenate([[S[0]*r[0]/2],S[0]*r[0]/2+np.cumsum(.5*(S[1:]+S[:-1])*np.diff(r))])/r**2
    best.append((*fit(e),s0))
for f in (best[0],min(best),best[-1]):print(f"s0 {f[3]:.1e} (a pull of {2*np.pi*f[3]*1e6/3.0857e19:.1e} m/s^2): rms {f[0]:.3f}, left over with mass {f[2]:+.2f}")
print("to compare: closing .149, extra ~ root(arriving)/R .154, as many as arrive .301, Newton .517")

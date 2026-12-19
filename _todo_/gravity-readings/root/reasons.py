# EVERY REASON FOR A ROOT I COULD BUILD. Each is worked out to g ~ M^a r^b where the pull is weak; flat curves with v^4 ~ M need a=1/2, b=-1.
# Then its size for a galaxy of 1e11 suns at 30 kpc. Powers are computed by solving each one numerically, not typed in.
import math
G=6.674e-11;c=2.998e8;H=1.81e-18;Ms=1.989e30;kpc=3.086e19;yr=3.156e7   # H = H_Lambda = 67.4 sqrt(.685) km/s/Mpc
a0=1.2e-10
gN=lambda M,r:G*M/r**2
rb=lambda M:math.sqrt(G*M/(c*H))                # the ball: where the arriving rays are down to a fixed density, taken as g_N = c H
def root(f,lo=1e-30,hi=1e10):
    for _ in range(300):
        m=math.sqrt(lo*hi)
        if f(m)>0:lo=m
        else:hi=m
    return m
def shell(M,r,dens,N=2000):                     # pull of something spread round the mass with density dens(x): enclosed / r^2
    lo=rb(M)*1e-3;s=0
    for i in range(N):
        x=lo*(r/lo)**((i+.5)/N); s+=dens(x)*x**3*math.log(r/lo)/N
    return s/r**2
L=c/H
R=[
 ("ball: its volume holds back growth (H^2 x volume/r^2)",lambda M,r:H*H*rb(M)**3/r**2),
 ("ball: its surface sends",lambda M,r:c*H*rb(M)**2/r**2),
 ("ball: its radius sends (level fixed at its edge, then diffusing)",lambda M,r:c*H*rb(M)*L/r**2),
 ("ball: the LEVEL of what diffuses out of it (no direction in it)",lambda M,r:c*H*rb(M)/r),
 ("ball: beyond its edge rays spread over one dimension less",lambda M,r:c*H*rb(M)/r),
 ("body: its surface at fixed stuff (M^2/3) sends",lambda M,r:G*M**(2/3)*(2e41)**(1/3)/r**2),
 ("growth held back where rays are, in proportion to them",lambda M,r:shell(M,r,lambda x:H*H*(gN(M,x)/(c*H)))),
 ("growth held back as measured (rays^1.64)",lambda M,r:shell(M,r,lambda x:H*H*min(1,(gN(M,x)/(c*H))**1.64))),
 ("vacuum flowing in at fall speed, carried on by growth: H sqrt(2GM/r)",lambda M,r:H*math.sqrt(2*G*M/r)),
 ("two flows crossing: fall speed x c / r",lambda M,r:math.sqrt(2*G*M/r)*c/r),
 ("growth through the body's OWN turning time v/g",lambda M,r:root(lambda g:gN(M,r)*(1+H*math.sqrt(g*r)/g)-g)),
 ("growth through ONE ORBIT's fraction, r/c (light crossing)",lambda M,r:gN(M,r)*(1+H*r/c)),
 ("growth over the ball c^2/g a body can be reached from",lambda M,r:root(lambda g:gN(M,r)*(1+H*c/g)-g)),
 ("constant feedback: pull meets more, pulls more (k=.5)",lambda M,r:gN(M,r)/(1-.5)),
 ("chance: the spread in how many rays arrive, sqrt(count)",lambda M,r:math.sqrt(gN(M,r)*c*H)),
 ("share: source rays over the pairs they themselves make",lambda M,r:c*H*(lambda n:n/math.sqrt(n*n+4*n))(gN(M,r)/(c*H))),
 ("share: the same, over the vacuum's own pairs",lambda M,r:c*H*(lambda n:n/math.sqrt(n*n+4))(gN(M,r)/(c*H))),
 ("loose rays making loose rays, exactly at break-even",lambda M,r:math.sqrt(gN(M,r)*c*H)),
]
M,r=1e11*Ms,3e5*kpc   # far out, so the weak-end power is what is read
need=math.sqrt(gN(1e11*Ms,30*kpc)*a0)
print("needed at 30 kpc, 1e11 suns: %.1e m/s^2 (Newton %.1e)\n"%(need,gN(1e11*Ms,30*kpc)))
print("%-70s  M^    r^    size/needed"%"")
for name,f in R:
    a=math.log(f(M*1.01,r)/f(M,r))/math.log(1.01);b=math.log(f(M,r*1.01)/f(M,r))/math.log(1.01)
    print("%-70s %5.2f %5.2f   %8.1e  %s"%(name,a,b,f(1e11*Ms,30*kpc)/need,"POWERS FIT" if abs(a-.5)<.06 and abs(b+1)<.06 else "flat, v^%.1f ~ M"%(2/a) if abs(b+1)<.06 else ""))
print("\nTIMES. what a window reason needs at g = a_0, against what a galaxy has")
print("   c/g %.0f Gyr, v/g with v = .2c %.0f Gyr ; age 13.8 Gyr ; an orbit at 8 kpc, 230 km/s %.2f Gyr, its pull turns right round in that"%(c/a0/yr/1e9,.2*c/a0/yr/1e9,2*math.pi*8*kpc/2.3e5/yr/1e9))
print("STARS. a root taken star by star: N sqrt(m) against sqrt(N m), 1e11 stars: %.0e times too much"%math.sqrt(1e11))

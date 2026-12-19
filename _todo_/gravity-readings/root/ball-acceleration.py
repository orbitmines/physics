# The ball of vacuum, read as ACCELERATION. Units: c = H = 1, so a fixed density at the edge means radius r_e = sqrt(M).
# Everything the ball gives is sqrt(M)/R^q. Each way such a thing can move a body, with the acceleration MEASURED off the motion, not typed in.
# Needed: M^0.5 R^-1.
import math
def along(acc,M,R):
    """a body let go at R from rest, moved by RK4; its acceleration read off the path"""
    dt=1e-4*R/max(1e-300,math.sqrt(abs(acc(M,R,0.))*R)); x,v=R,0.
    def f(x,v):return v,acc(M,x,v)
    for _ in range(40):
        a=f(x,v);b=f(x+dt/2*a[0],v+dt/2*a[1]);c=f(x+dt/2*b[0],v+dt/2*b[1]);d=f(x+dt*c[0],v+dt*c[1])
        x+=dt/6*(a[0]+2*b[0]+2*c[0]+d[0]);v+=dt/6*(a[1]+2*b[1]+2*c[1]+d[1])
    return -v/(40*dt)
def carried(u,M,R,grow=0):
    """a body carried along by inflow u(M,x): only its place is moved; speeds at two moments give the acceleration. grow: the speed also kept up by growth"""
    dt=1e-5*R/u(M,R);x=R;p=[R]
    for _ in range(2):
        k=-u(M,x);m=-u(M,x+dt/2*k);x+=dt*m;p.append(x)
    s0=u(M,p[0]);s1=u(M,p[2]);return (s1-s0)/(2*dt)+grow*s0
def powers(f,M=1e4,R=1e5):
    return math.log(f(M*1.1,R)/f(M,R))/math.log(1.1),math.log(f(M,R*1.1)/f(M,R))/math.log(1.1)
print("%-74s M^    R^"%"what the ball gives, and how it moves a body")
for q,name in ((2,"flux / slope, sqrt(M)/R^2"),(1,"level, sqrt(M)/R")):
    u=lambda M,x,q=q:math.sqrt(M)/x**q
    rows=[("a push each tick, kept as momentum (the rules)",lambda M,R:along(lambda M,x,v:-u(M,x),M,R)),
          ("a flow carrying the body: speed = it, acceleration = its change",lambda M,R:carried(u,M,R)),
          ("the same flow, with growth H acting on the speed",lambda M,R:1.*u(M,R)),
          ("orbit at speed v = sqrt(a R): centripetal from the flow's turning, u v/R",lambda M,R:(lambda w:w)(u(M,R)**2/R)),
          ("summed over the crossing time R/c: a SPEED, not an acceleration",lambda M,R:u(M,R)*R)]
    for n,f in rows:
        a,b=powers(f);print("  %-72s %5.2f %5.2f %s"%(name.split(",")[0]+": "+n if 0 else name[:14]+" | "+n,a,b,"<- 1/R, sqrt(M)" if abs(a-.5)<.02 and abs(b+1)<.02 else ""))
print("\nWhat a flow would have to be to give sqrt(M)/R as acceleration: u^2/2 = sqrt(M) ln(R/R0), so near R its powers:")
w=lambda M,R:math.sqrt(2*math.sqrt(M)*math.log(1e30/R));a,b=powers(w);print("   u ~ M^%.2f R^%.2f"%(a,b))
print("\nSpeed round a circle, v = sqrt(a R), for the push sqrt(M)/R^2 and for what is needed")
for q in (2,1):
    a,b=powers(lambda M,R:math.sqrt(math.sqrt(M)/R**q*R));print("   a = sqrt(M)/R^%d : v ~ M^%.2f R^%.2f"%(q,a,b))
print("\nThe one flow that fits: inflow c r_e/R, kept up by growth: a = H c r_e/R. Size, 1e11 suns at 30 kpc")
G,c,H,M,R=6.674e-11,2.998e8,1.81e-18,1.989e41,30*3.086e19
re=math.sqrt(G*M/(c*H));u=c*re/R;need=math.sqrt(G*M/R**2*1.2e-10)
print("   r_e %.1f kpc; inflow %.2f c; H u %.1e, needed %.1e; but the same flow's own change, u^2/R = %.1e, %.0e times the needed"%(re/3.086e19,u/c,H*u,need,u*u/R,u*u/R/need))

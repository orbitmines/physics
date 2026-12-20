# WHICH KIND OF QUANTITY GOES AS THE ROOT OF THE MASS. Worked out, no run.
# 1. A ray pulls c once; at pull g a place gets g/c rays a time. On its way out to R a ray at that field meets g R/c^2 = (v/c)^2 others. So rays in flight cannot thin each other: any loss two at a time is off by (v/c)^2.
import numpy as np
for nm,v,R in (("dwarf",50,5),("Milky Way",220,20),("giant",300,60)):
    t=R*3.0857e19/2.998e8/3.156e7;print(f"{nm:10s} v {v} km/s at {R} kpc: meetings on the way out {(v*1e3/2.998e8)**2:.1e}; light crosses in {t:.1e} yr, c/g is {2.998e8/((v*1e3)**2/(R*3.0857e19))/3.156e7:.1e} yr")
# 2. Root of the mass = the RADIUS of the ball whose edge has a fixed pull: r_e = root(M/a0). Area and volume of it go as M and M^1.5. Which far quantities go as the radius?
print("\na ball of radius r_e, far away:")
for nm,p in (("covers lines (shadow, straight rays sent from its skin)",2),("holds so much (volume)",3),("sends by spreading from an edge held at one level (capacity, 4 pi D r_e)",1),("vacuum piled 1/R^2 inside it, the amount of it",1)):
    print(f"  {nm}: r_e^{p} -> mass^{p/2}")
print("\nonly the last two. Spreading needs an amount of something that is KEPT and a level held at the edge: level r_e/R, flow r_e/R^2.")
print("time for it to spread R at steps l a tick: R^2/(l c). For 20 kpc inside 13.8 Gyr a step has to be at least",f"{(20*3.0857e19)**2/(13.8e9*3.156e7)/2.998e8/9.461e15:.2e} light years")
# 3. A flow that goes as the radius, read as a pull: r_e/R^2 falls as Newton does -> no flat curve. Read as its level r_e/R: flat, a0 r_e/R = root(M a0)/R, the closing. So: level, not flow.
G,a0=6.674e-11,1.2e-10
for M in (1e8,1e10,1e12):print(f"  {M:.0e} suns: r_e {np.sqrt(G*M*1.989e30/a0)/3.0857e19:.2f} kpc, flat speed {(G*M*1.989e30*a0)**.25/1e3:.0f} km/s")

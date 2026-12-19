# (5) share and (6) break-even, solved from the vacuum's own balance instead of assumed.
import math
# One way carries a stream n (right minus left, which the rules never change). Pairs P on it: x*y = P, x-y = n.
# Pairs are made by the vacuum (P0) and, at most, in proportion to the stream (q n). share = n/(x+y) = n/sqrt(n^2+4P)
print("share, power at the weak end (stream 1e-8 to 1e-6)")
for P0 in (0,1e-12,1e-6,1e-3):
  for q in (.01,.66):
    f=lambda n:n/math.sqrt(n*n+4*(P0+q*n)); print("   vacuum pairs %-6g, pairs a stream ray makes %.2f : power %.2f"%(P0,q,math.log(f(1e-6)/f(1e-8))/math.log(100)))
# break-even: loose rays rho, each begets k, two end each other b rho^2, the vacuum makes h0, the stream makes n: 0 = h0 + n + (k-1) rho - b rho^2
print("loose rays, what the stream ADDS, power at the weak end")
for h0,k in ((0,1),(0,.99),(1e-6,1),(1e-3,1),(1e-3,1.5)):
    f=lambda n:((k-1)+math.sqrt((k-1)**2+4*(h0+n)))/2; a=lambda n:n*2/(math.sqrt((k-1)**2+4*(h0+n))+math.sqrt((k-1)**2+4*h0)) # f(n)-f(0)
    print("   made by the vacuum %-6g begets %.2f : power %.2f"%(h0,k,math.log(a(1e-8)/a(1e-10))/math.log(100)))

import json, numpy as np, os, sys
D='/tmp/claude-1000/s/682900924797/scratchpad/hyd/l2/'
def load(t):
    f=D+f'p_{t}.json'
    if not os.path.exists(f) or not os.path.getsize(f): return None
    return np.array(json.load(open(f))['rows'])
def times(r):
    fx=r[:,0]; i=int(np.argmax(fx))
    if 0<i<len(fx)-1:
        a,b,c=fx[i-1],fx[i],fx[i+1]; tp=i+0.5*(a-c)/(a-2*b+c)
    else: tp=float(i)
    h=fx[i]/2; j=int(np.argmax(fx>=h)); th=j-1+(h-fx[j-1])/(fx[j]-fx[j-1])
    # first moment of arrival time over the whole window
    tm=(np.arange(len(fx))*fx).sum()/fx.sum()
    return tp,th,tm,fx[i],fx.sum()
n=load('none')
if n is None: sys.exit('no none')
tn=times(n); print('none: peak t %.4f  half-rise t %.4f  mean t %.4f  peak %.5g  total %.6g  (window %d)'%(tn+(len(n),)))
for b in ['4','6','8','12','16']:
    r=load(b)
    if r is None: continue
    t=times(r); print('b %3s: d peak %+.4f  d half %+.4f  d mean %+.4f   d total/total %+.3e   ycent %+.5f (none %+.5f) zcent %+.5f'%(b,t[0]-tn[0],t[1]-tn[1],t[2]-tn[2],(t[4]-tn[4])/tn[4], r[:,4].sum()/r[:,3].sum(), n[:,4].sum()/n[:,3].sum(), r[:,5].sum()/r[:,3].sum()))
def q(r, f):
    c=np.cumsum(r[:,0]); c=c/c[-1]; j=int(np.argmax(c>=f)); return j-1+(f-c[j-1])/(c[j]-c[j-1])
print('quantile shifts (own-normalised cumulative flux), ticks:')
for b in ['4','6','8','12','16']:
    r=load(b)
    if r is None: continue
    print('b %3s: '%b + '  '.join('q%.2f %+.4f'%(f, q(r,f)-q(n,f)) for f in (.05,.1,.25,.5)))

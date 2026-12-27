import json,numpy as np,sys,os
H='/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
tags=[t for t in ['b0','b.02','b.1','b.5'] if os.path.exists(H+f'exp_{t}.json')]
X={t:json.load(open(H+f'exp_{t}.json')) for t in tags}
d0=X[tags[0]];NB=d0['bin']['NB'];RM=d0['bin']['RM'];cnt=np.array(d0['bin']['cnt'])
r=(np.arange(NB)+.5)/NB*RM; ts=sorted(map(int,d0['base']))
# coarse bins of width ~0.45
edges=np.arange(0,RM+1e-9,0.45); cb=np.digitize(r,edges)-1; nc=len(edges)-1
def coarse(v):
    out=np.zeros(nc);w=np.zeros(nc)
    for i in range(NB):
        if cnt[i]>0 and cb[i]<nc: out[cb[i]]+=v[i]*cnt[i]; w[cb[i]]+=cnt[i]
    return np.where(w>0,out/np.maximum(w,1e-9),np.nan),w
rc=(edges[:-1]+edges[1:])/2
def arr(d,key,t,comp):
    a,b=d[key][str(t)]; a=np.array(a);b=np.array(b)
    return a-b if comp=='net' else a+b
vac=X['b0']['base'] if 'b0' in X else None
for t in tags:
    d=X[t]; tl=ts[-1]
    bn=arr(d,'base',tl,'net'); bt=arr(d,'base',tl,'tot')
    if vac: bt=bt-arr(X['b0'],'base',tl,'tot'); bn=bn-arr(X['b0'],'base',tl,'net')
    c,_=coarse(bn); c2,_=coarse(bt)
    print(f'== bg {d["bg"]}: steady net polarity held (minus vacuum) by r:',' '.join(f'{x:.1f}:{y:+.3f}' for x,y in zip(rc[:12],c[:12])))
    print(f'   total rays held (minus vacuum):',' '.join(f'{x:.1f}:{y:+.3f}' for x,y in zip(rc[:12],c2[:12])))
    for s in ['p','m']:
        if not d[s]: continue
        N=[(arr(d,s,tt,'net')*cnt).sum() for tt in ts]
        print(f'   pulse {s}: total net polarity t42 {N[0]:+.3f} t50 {N[8]:+.3f} t60 {N[18]:+.3f} t70 {N[28]:+.3f} t90 {N[-1]:+.3f}; rate 70->90 {np.log(N[28]/N[-1])/20 if N[28]*N[-1]>0 else float("nan"):.4f}')
        a,_=coarse(arr(d,s,70,'net')); b,_=coarse(arr(d,s,89,'net'))
        rate=-np.log(np.abs(b/a))/19
        print(f'     local decay rate 70->89 by r:',' '.join(f'{x:.1f}:{y:.4f}' for x,y in zip(rc[:14],rate[:14])))
        p,_=coarse(arr(d,s,60,'net'))
        print(f'     profile t60:',' '.join(f'{x:.1f}:{y:+.2e}' for x,y in zip(rc[:14],p[:14])))

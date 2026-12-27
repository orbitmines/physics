import json, numpy as np, os, glob
H='/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
G=json.load(open(H+'graphs.json'))['S3']; X=np.array(G['X']); n=len(X)
anti=np.array([int(np.argmin(np.linalg.norm(X+X[i],axis=1))) for i in range(n)])
A=np.zeros((n,n))
for a,b in G['E']: A[a,b]=A[b,a]=1
ev,V=np.linalg.eigh(np.diag(A.sum(1))-A)
lv=np.round(ev,3); levels=[]; i=0
while i<n:
    j=i
    while j<n and abs(lv[j]-lv[i])<1e-2: j+=1
    levels.append((i,j)); i=j
def weights(c):
    c=np.array(c,float); c=c-c.mean(); e=(c+c[anti])/2; o=c-e; t=(c**2).sum() or 1
    p=V.T@c; lw=[(p[a:b]**2).sum()/t for a,b in levels[:6]]
    return (e**2).sum()/t, (o**2).sum()/t, lw
def series(f):
    runs=json.load(open(f)); out=[]
    for run in runs:
        rows=[r for r in run['rows'] if r.get('cw')]; out.append([(r['t'],)+tuple([weights(r['cw'])[0]]) for r in rows])
    return out
print('levels (degeneracy):',[b-a for a,b in levels[:7]])
for tr in ('R0','R1'):
    print(f'== P1 {tr}: even-weight fraction of the closed-way lit pattern (mean removed), mean over 8 seeds; chance 0.5')
    for k in ('L0','L1','L2','L3','L4','L5','E0','O0'):
        f=H+f'rsnap_P1_{tr}_{k}.json'
        if not os.path.exists(f): continue
        S=np.array([[x[1] for x in s] for s in series(f)]); ts=[x[0] for x in series(f)[0]]
        pick=[i for i,t in enumerate(ts) if t in (4,6,10,20,40,80,120,178)]
        print(f'  {k}: '+'  '.join(f't{ts[i]} {S[:,i].mean():.3f}+-{S[:,i].std(ddof=1)/np.sqrt(len(S)):.3f}' for i in pick))
    print(f'== P2 {tr}: probe events (− on the shell at 60,75,...,165): even fraction 6 ticks before against 6-12 ticks after')
    for k in ('L1','L2','L3','L4'):
        f=H+f'rsnap_P2_{tr}_{k}.json'
        if not os.path.exists(f): continue
        runs=json.load(open(f)); flips=0; tot=0; d=[]; base=[]
        for run in runs:
            rows={r['t']:weights(r['cw'])[0] for r in run['rows'] if r.get('cw')}
            for tp in range(60,170,15):
                b=np.mean([rows[t] for t in rows if tp-6<=t<tp]); a=np.mean([rows[t] for t in rows if tp+6<=t<=tp+12]); d.append(a-b); flips+=(b>.5)!=(a>.5); tot+=1
            for tp in range(20,60,6):   # control: no probe, same lags
                b=np.mean([rows[t] for t in rows if tp-6<=t<tp]); a=np.mean([rows[t] for t in rows if tp+6<=t<=tp+12]); base.append(a-b)
        print(f'  {k}: events {tot}, parity-side flips {flips} ({flips/tot:.2f}), mean change {np.mean(d):+.3f}+-{np.std(d)/np.sqrt(len(d)):.3f}, |change| {np.mean(np.abs(d)):.3f} vs no-probe {np.mean(np.abs(base)):.3f}')

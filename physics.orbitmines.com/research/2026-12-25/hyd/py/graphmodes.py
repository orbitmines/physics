import json,numpy as np
H='/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
G=json.load(open(H+'graphs.json'))
for name in ['S2','S3']:
    g=G[name]; n=g['n']; A=np.zeros((n,n))
    for i,j in g['E']: A[i,j]=A[j,i]=1
    w,v=np.linalg.eigh(A); keys=np.round(w,3); spaces=[(k,v[:,keys==k]) for k in sorted(set(keys),reverse=True)]
    import os; d=json.load(open(H+f'graph_{name}{os.environ.get("SUF","")}.json')); R=d['rows']; ts=sorted(map(int,R))
    vac=[R[str(t)]['vac'] for t in ts if 'vac' in R[str(t)]]
    print(f'== {name}: vacuum lit share by t/20: {vac}')
    X=np.array([R[str(t)]['d'] for t in ts])
    print('   total net polarity t41,45,50,60,80,120,160:',[round(X[ts.index(t)].sum(),4) for t in [41,45,50,60,80,120,160]])
    for k,V in spaces[:9]:
        c=X@V  # coefficients per tick
        a=np.linalg.norm(c,axis=1)
        def rate(t1,t2): 
            i,j=ts.index(t1),ts.index(t2); return np.log(a[i]/a[j])/(t2-t1) if a[j]>0 and a[i]>0 else np.nan
        # sign pattern of the leading coefficient over ticks 41..60 (oscillation?)
        lead=c[:, np.argmax(np.abs(c[ts.index(45)]))]
        flips=int(np.sum(np.diff(np.sign(lead[ts.index(42):ts.index(80)]))!=0))
        print(f'   eig {k:+.3f} x{V.shape[1]:2d}: amp t42 {a[ts.index(42)]:.2e} t50 {a[ts.index(50)]:.2e} t60 {a[ts.index(60)]:.2e}  decay/tick 42-50 {rate(42,50):.3f} 50-70 {rate(50,70):.3f}  sign flips 42-80 {flips}')

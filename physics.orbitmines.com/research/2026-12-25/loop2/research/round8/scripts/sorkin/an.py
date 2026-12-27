import json,glob,numpy as np
for e in ['qo','qa']:
    fs=sorted(glob.glob(f'sk_{e}_s*.json')); fs=[f for f in fs if open(f).read(1)]
    if not fs: continue
    D=[json.load(open(f))['out'] for f in fs]; n=len(D)
    P={k:np.array([d[k] for d in D]) for k in D[0]}   # seeds × y
    I2=P['AB']-P['A']-P['B']; I2b=P['BC']-P['B']-P['C']; I2c=P['AC']-P['A']-P['C']
    I3=P['ABC']-P['AB']-P['BC']-P['AC']+P['A']+P['B']+P['C']
    m=lambda X: (X.mean(0), X.std(0,ddof=1)/np.sqrt(n) if n>1 else np.full(X.shape[1],np.nan))
    tot=lambda X: X.sum(1)
    def T(X): v=tot(X); return f'{v.mean():+7.2f}±{(v.std(ddof=1)/np.sqrt(n) if n>1 else np.nan):.2f}'
    print(f'== {e}: seeds {n}. totals over y (rays a tick on the band):')
    for k in ['A','B','C','AB','BC','AC','ABC']: print(f'   P_{k:3s} {T(P[k])}')
    print(f'   I2(AB) {T(I2)}  I2(BC) {T(I2b)}  I2(AC) {T(I2c)}  I3 {T(I3)}')
    # per-y: chi2 of I2, I3 against 0
    for name,X in [('I2(AB)',I2),('I3',I3)]:
        mu,se=m(X)
        if n>1: c=np.nansum((mu/se)**2); print(f'   {name}: per-y χ² vs 0 = {c:.1f} over {X.shape[1]} bins; max |mean| {np.abs(mu).max():.3f}')

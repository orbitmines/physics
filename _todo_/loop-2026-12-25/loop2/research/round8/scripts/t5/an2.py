import json,glob,numpy as np,collections,sys
PAT=sys.argv[1] if len(sys.argv)>1 else 'a_k*_s*.json'
# rows: fx fy fz in out | front: Fin Fout nin nout | back: Fin Fout nin nout ; split re-point ticks (phase 0) from the rest
G=collections.defaultdict(list)
for f in sorted(glob.glob(PAT)):
    d=json.load(open(f)); k=d['DRIVE']; st=float(f.split('_st')[1].split('_s')[0])
    for r in d['res']:
        a=np.array([x[0] for x in r['rows']])
        if a.shape[1]<13: continue
        ph=np.arange(len(a))%k if k else np.ones(len(a))
        G[(k,st)].append((a[ph!=0].mean(0), a[ph==0].mean(0) if k else a.mean(0)*np.nan))
print('β     n | between re-points: Fx  front(Fin Fout nin nout)  back(Fin Fout nin nout) | at re-point: Fx in out')
for (k,st),v in sorted(G.items(),key=lambda x:(st:=x[0][1]/x[0][0] if x[0][0] else 0)):
    A=np.array([x[0] for x in v]); B=np.array([x[1] for x in v]); n=len(v); e=lambda X,i: X[:,i].std(ddof=1)/np.sqrt(n) if n>1 else np.nan
    b=st/k if k else 0
    print(f'{b:.3f} {n} | {A[:,0].mean():+6.2f}±{e(A,0):.2f}  F ({A[:,5].mean():+6.1f} {A[:,6].mean():+6.1f} {A[:,7].mean():5.1f} {A[:,8].mean():5.1f})  B ({A[:,9].mean():+6.1f} {A[:,10].mean():+6.1f} {A[:,11].mean():5.1f} {A[:,12].mean():5.1f}) | {np.nanmean(B[:,0]):+6.1f} {np.nanmean(B[:,3]):5.0f} {np.nanmean(B[:,4]):5.0f}')

import json,glob,numpy as np,collections
G=collections.defaultdict(list)
for f in sorted(glob.glob('a_k*_s*.json')):
    d=json.load(open(f)); k=d['DRIVE']; st=f.split('_st')[1].split('_s')[0]
    for r in d['res']:
        a=np.array([x[0] for x in r['rows']])  # cols fx fy fz nin nout
        G[(k,st)].append((a[:,0].mean(),a[:,1].mean(),a[:,2].mean(),a[:,3].mean(),a[:,4].mean(),r['lost'],r['closedLitEnd'],a[:,0].std()/np.sqrt(len(a))))
for (k,st),v in sorted(G.items(),key=lambda x:(x[0][0]==0, -float(x[0][1])/max(x[0][0],1))):
    v=np.array(v); n=len(v); beta=float(st)/k if k else 0
    m=lambda i: f'{v[:,i].mean():+.2f}±{v[:,i].std(ddof=1)/np.sqrt(n) if n>1 else v[0,7]:.2f}'
    print(f'k {k:2d} step {st} β≈{beta:.3f} seeds {n}: Fx {m(0)} Fy {m(1)} Fz {m(2)} | in {v[:,3].mean():.1f} out {v[:,4].mean():.1f} | lost {v[:,5].mean():.0f} closed-lit {v[:,6].mean():.0f}')

import json,glob,numpy as np,collections
G=collections.defaultdict(list)
for f in glob.glob('a_k*_s*.json')+glob.glob('x_*_k*.json'):
    d=json.load(open(f)); ex=d.get('EXPOSE','ghost'); k=d['DRIVE']; st=float(f.split('_st')[1].split('_s')[0]); b=st/k if k else 0
    for r in d['res']:
        a=np.array([x[0] for x in r['rows']]); ph=np.arange(len(a))%k if k else np.ones(len(a))
        G[(ex,b)].append((a[:,0].mean(), a[ph!=0,0].mean(), a[:,3].mean(), a[:,4].mean()))
base=np.array(G[('ghost',0)]); b0=base[:,0].mean(); print('baseline β 0:', f'{b0:+.2f}±{base[:,0].std(ddof=1)/np.sqrt(len(base)):.2f}', 'in', base[:,2].mean().round(1), 'out', base[:,3].mean().round(1), 'n', len(base))
for ex in ['ghost','dark','vac','lb']:
    for b in [.025,.05,.1,.2]:
        v=np.array(G.get((ex,b),[]))
        if not len(v): continue
        n=len(v); e=np.sqrt(v[:,0].var(ddof=1)/n+base[:,0].var(ddof=1)/len(base)) if n>1 else np.nan
        print(f'{ex:5s} β {b:.3f} n {n}: F−F0 {v[:,0].mean()-b0:+6.2f}±{e:.2f}  (between re-points {v[:,1].mean()-b0:+6.2f})  in {v[:,2].mean():6.1f} out {v[:,3].mean():6.1f}  net sent {v[:,3].mean()-v[:,2].mean():6.1f}')

import json,glob,numpy as np,collections
G=collections.defaultdict(list)
for f in glob.glob('a_k*_s*.json')+glob.glob('x_*_k*.json')+glob.glob('w_*.json'):
    d=json.load(open(f)); ex=d.get('EXPOSE','ghost'); k=d['DRIVE']; st=float(f.split('_st')[1].split('_')[0].replace('.json','')); w=d.get('WF',0) or 0
    b=st/k if k else 0
    for r in d['res']:
        a=np.array([x[0] for x in r['rows']]); G[(ex,b,k,st,w)].append((a[:,0].mean(), a[:,3].mean(), a[:,4].mean()))
rest=np.array(G[('ghost',0,0,.5,0)]); F0=rest[:,0].mean(); N0=(rest[:,2]-rest[:,1]).mean()
print(f'rest: F {F0:+.2f}  net sent {N0:.1f}')
for ex in ['ghost','dark']:
  for key in sorted(k for k in G if k[0]==ex and k[1]>0):
    _,b,k,st,w=key; v=np.array(G[key]); n=len(v); net=(v[:,2]-v[:,1]); e=v[:,0].std(ddof=1)/np.sqrt(n) if n>1 else np.nan
    print(f'{ex:5s} β {b:.3f} (k {k}, step {st}) w {w}: n {n} F−F0 {v[:,0].mean()-F0:+6.2f}±{e:.2f}  net sent {net.mean():6.1f}  lost a jump {(N0-net.mean())*k:6.0f}')

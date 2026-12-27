import json, numpy as np
lev={1:4,2:9,3:16,4:25,5:36}; par={4:'odd',9:'even',16:'odd',25:'even',36:'odd'}
res={}
for k,n in lev.items():
    runs=json.load(open(f'/tmp/claude-1000/s/682900924797/scratchpad/hyd/rsnap_PAR_{k}.json'))
    late=[np.mean([r['jw'] for r in run['rows'] if r['t']>=40]) for run in runs]
    t10=[[r['jw'] for r in run['rows'] if r['t']==10][0] for run in runs]
    res[n]=late
    print(f'level {n:2d} ({par[n]:4s}) seeds {len(late)}: late jw mean {np.mean(late):6.1f} sd {np.std(late,ddof=1):5.1f} se {np.std(late,ddof=1)/np.sqrt(len(late)):5.1f}   t10 mean {np.mean(t10):6.1f}   per seed', ' '.join(f'{x:.0f}' for x in late))
E=np.concatenate([res[9],res[25]]); O=np.concatenate([res[4],res[16],res[36]])
d=E.mean()-O.mean(); se=np.sqrt(E.var(ddof=1)/len(E)+O.var(ddof=1)/len(O))
print(f'even {E.mean():.1f} (n {len(E)}) odd {O.mean():.1f} (n {len(O)}) diff {d:.1f} +- {se:.1f}  = {d/se:.1f} sigma')
# rank test: Mann-Whitney
from itertools import product
U=sum((e>o)+0.5*(e==o) for e,o in product(E,O)); print('P(even>odd) =', U/(len(E)*len(O)))

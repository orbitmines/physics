import json, numpy as np, os
H='/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
lev={'L1':(4,'odd'),'L2':(9,'even'),'L3':(16,'odd'),'L4':(25,'even'),'L5':(36,'odd')}
def late(f):
    runs=json.load(open(f)); return [np.mean([r['jw'] for r in run['rows'] if r['t']>=40]) for run in runs]
def cmp(E,O,lab):
    E=np.array(E);O=np.array(O); d=E.mean()-O.mean(); se=np.sqrt(E.var(ddof=1)/len(E)+O.var(ddof=1)/len(O)); print(f'  {lab}: even/closed {E.mean():.1f} (n {len(E)})  odd/open {O.mean():.1f} (n {len(O)})  diff {d:+.1f} +- {se:.1f} = {d/se:.1f} sigma')
for tr in ('R0','R1'):
    f0=H+f'rsnap_TRD_{tr}_L0.json'
    if os.path.exists(f0):
        for lab,f in [('L0 uniform',f0)]+[(k,H+f'rsnap_TRD_{tr}_{k}.json') for k in ('L1','L2','L3','L4','L5','E0','O0')]:
            if not os.path.exists(f): continue
            runs=json.load(open(f)); J=np.array([[r['jw'] for r in run['rows'] if r['t'] in (5,10,20,40,80,120)] for run in runs]); print(f'  {tr} {lab} jw at t5,10,20,40,80,120:', ' '.join(f'{x:.0f}' for x in J.mean(0)), ' seed range at t120', int(J[:,-1].min()), int(J[:,-1].max()))
    print(f'== trades in joined spaces, {tr}')
    E=[];O=[]
    for k,(n,p) in lev.items():
        f=H+f'rsnap_TRD_{tr}_{k}.json'
        if not os.path.exists(f): continue
        x=late(f); (E if p=='even' else O).extend(x); print(f'  level {n:2d} {p:4s}: {np.mean(x):6.1f} +- {np.std(x,ddof=1)/np.sqrt(len(x)):4.1f}   range {min(x):.0f}-{max(x):.0f}')
    if E and O: cmp(E,O,'modes')
    E=[];O=[]
    for k in ['E0','E1','E2','E3','O0','O1','O2','O3']:
        f=H+f'rsnap_TRD_{tr}_{k}.json'
        if not os.path.exists(f): continue
        x=late(f); (E if k[0]=='E' else O).extend(x); print(f'  random {k}: {np.mean(x):6.1f}')
    if E and O: cmp(E,O,'random sets')

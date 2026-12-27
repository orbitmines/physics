import json, numpy as np, os
H='/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
lev={'L1':(4,'odd'),'L2':(9,'even'),'L3':(16,'odd'),'L4':(25,'even'),'L5':(36,'odd')}
def late(f):
    runs=json.load(open(f)); return [np.mean([r['jw'] for r in run['rows'] if r['t']>=40]) for run in runs]
def cmp(E,O,lab):
    E=np.array(E);O=np.array(O); d=E.mean()-O.mean(); se=np.sqrt(E.var(ddof=1)/len(E)+O.var(ddof=1)/len(O)); print(f'  {lab}: even/closed {E.mean():.1f} (n {len(E)})  odd/open {O.mean():.1f} (n {len(O)})  diff {d:+.1f} +- {se:.1f} = {d/se:.1f} sigma')
for tr in ('R0','R1'):
    print(f'== /t on, {tr}')
    E=[];O=[]
    for k,(n,p) in lev.items():
        f=H+f'rsnap_B10_{tr}_{k}.json'
        if not os.path.exists(f): continue
        x=late(f); (E if p=='even' else O).extend(x); print(f'  level {n:2d} {p:4s}: {np.mean(x):6.1f} +- {np.std(x,ddof=1)/np.sqrt(len(x)):4.1f}   range {min(x):.0f}-{max(x):.0f}')
    if E and O: cmp(E,O,'modes')
    E=[];O=[]
    for k in ['E0','E1','E2','E3','O0','O1','O2','O3']:
        f=H+f'rsnap_B10_{tr}_{k}.json'
        if not os.path.exists(f): continue
        x=late(f); (E if k[0]=='E' else O).extend(x); print(f'  random {k}: {np.mean(x):6.1f}')
    if E and O: cmp(E,O,'random sets')

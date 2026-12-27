import json,glob,numpy as np,collections
# pull of B on A (toward B +): (A_both + B_both)/2 − A_nob, per seed, plateau window
def win(f,lo,hi):
    d=json.load(open(f)); a=np.array(d['rows']); t=np.arange(len(a))+d['t0']; m=(t>=lo)&(t<hi); return a[m]
for lo,hi in [(100,300),(200,300)]:
    print(f'window [{lo},{hi})')
    for R in [8,12,16,20]:
        P=[];S=[]
        for f in sorted(glob.glob(f'b_R{R}_both_s*.json')):
            g=f.replace('_both_','_nob_')
            try: a=win(f,lo,hi); b=win(g,lo,hi)
            except FileNotFoundError: continue
            both=(a[:,0]-a[:,5])/2; P.append(both.mean()-b[:,0].mean()); S.append(np.sqrt(both.var()/len(both)+b[:,0].var()/len(b)))
        if P: P=np.array(P); print(f'  R {R}: seeds {len(P)} pull {P.mean():+6.2f} ± {(P.std(ddof=1)/np.sqrt(len(P)) if len(P)>1 else S[0]):.2f}   per seed', ' '.join(f'{x:+.1f}' for x in P))

import json, glob, numpy as np, collections
D='/tmp/claude-1000/s/682900924797/scratchpad/hyd/l1/'
agg=collections.defaultdict(lambda: collections.defaultdict(list)); born=collections.Counter()
for f in sorted(glob.glob(D+'r_*_*_*.json')):
    try: d=json.load(open(f))
    except Exception: continue
    b=(d.get('TREAD','R0'),d['RING']); st=np.array(d['st']); ntr=len(st); born[b]+=ntr*d['T']
    for w in ('src','none'):
        for a in d['out'][w]['arr']:
            k,rd,trades,dt,uy,uz,y,z,pl=a; y0,z0=st[k]; r0=np.hypot(y0,z0); ey,ez=y0/r0,z0/r0
            # radial (away from the x-axis = away from the source) and tangential parts of the exit hop and of the displacement
            agg[(b,w,rd,pl)]['ur'].append(uy*ey+uz*ez); agg[(b,w,rd,pl)]['ut'].append(-uy*ez+uz*ey)
            agg[(b,w,rd,pl)]['dr'].append((y-y0)*ey+(z-z0)*ez); agg[(b,w,rd,pl)]['dt'].append(dt); agg[(b,w,rd,pl)]['tr'].append(trades)
            agg[(b,w,rd,pl)]['rr'].append(np.hypot(y,z))
for b in sorted({k[0] for k in agg}):
    print(f'== ring b {b}: tags born per world per reading {born[b]}')
    for rd,lab in ((0,'a (dies at /t)'),(1,'b (passes on at /t)')):
        for pl in (0,1,2):
            S=agg[(b,'src',rd,pl)]; N=agg[(b,'none',rd,pl)]
            if not S['dt'] or not N['dt']: continue
            m=lambda L,k: (np.mean(L[k]), np.std(L[k])/np.sqrt(len(L[k])))
            line=f'  {lab:20s} plane{pl}: arrivals src {len(S["dt"])} none {len(N["dt"])} (ratio {len(S["dt"])/len(N["dt"]):.4f})'
            for k,nm in (('ur','hop radial(+away)'),('ut','hop tangential'),('dr','radial displacement'),('dt','transit')):
                a,ea=m(S,k); c,ec=m(N,k); line+=f' | {nm} {a-c:+.4f}+-{np.hypot(ea,ec):.4f}'
            print(line)

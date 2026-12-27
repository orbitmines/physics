import json,glob,numpy as np
fs=sorted(glob.glob('front_40_none_*.json'))
res={}
for f in fs:
    d=json.load(open(f)); at=np.array(d['at']).reshape(-1,3); E=np.array([float(v) for v in d['E'].split(',')]); N=40
    rel=(at-E+N/2)%N-N/2; r=np.linalg.norm(rel,axis=1); u=rel/np.maximum(r,1e-9)[:,None]
    for key in ['T','Tf','Td']:
        T=np.array(d[key])
        for name,v in [('axis',(1,0,0)),('face',(1,1,0)),('body',(1,1,1))]:
            v=np.array(v,float); v/=np.linalg.norm(v)
            # all symmetric copies of the direction
            cs=np.max(np.abs(np.stack([u@np.array(p) for p in set(__import__('itertools').permutations(v))],1)),1) if True else None
            cone=(cs>np.cos(np.radians(12)))&(T>0)&(r>3)
            for t in [8,12,16]:
                m=cone&(T<=t)
                if m.any(): res.setdefault((key,name,t),[]).append(r[m].max()/t)
for k in sorted(res): print(k, 'speed %.2f ± %.2f (n=%d)'%(np.mean(res[k]),np.std(res[k]),len(res[k])))

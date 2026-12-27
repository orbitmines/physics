import json,sys,numpy as np
d=json.load(open(sys.argv[1])); at=np.array(d['at']).reshape(-1,3); E=np.array([float(v) for v in d['E'].split(',')]); N=d['N']
rel=at-E; rel=(rel+N/2)%N-N/2
for key in ['T','Tf','Td']:
    T=np.array(d[key])
    print(key)
    for name,u in [('axis x',(1,0,0)),('axis -x',(-1,0,0)),('face xy',(1,1,0)),('body xyz',(1,1,1)),('(2,1,0)',(2,1,0))]:
        u=np.array(u,float); out=[]
        for k in range(1,12):
            p=k*u
            if np.abs(p).max()>N/2-1: break
            m=np.all(np.abs(rel-p)<1e-6,1)
            if m.any(): out.append((np.linalg.norm(p),T[m][0]))
        print('  %-9s'%name,' '.join('r%.1f:t%d'%o for o in out))

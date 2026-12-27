import json,os,numpy as np
for e in ['qo','qa']:
    P={}
    for S in ['A','B','C','AB','BC','AC','ABC']:
        f=f'f_{e}_{S}.json'
        if not os.path.exists(f) or os.path.getsize(f)==0: break
        d=json.load(open(f)); P[S]=np.array(d['h']).reshape(d['X'],d['Y'])
    if len(P)<7: continue
    print('==',e)
    for x in [20,24,28,36,48]:
        I2={k:P[k][x]-P[k[0]][x]-P[k[1]][x] for k in ['AB','BC','AC']}
        I3=P['ABC'][x]-P['AB'][x]-P['BC'][x]-P['AC'][x]+P['A'][x]+P['B'][x]+P['C'][x]
        pk=np.abs(P['ABC'][x]).max(); i2=max(np.abs(v).max() for v in I2.values()); i3=np.abs(I3).max()
        nmax=int(((P['ABC'][x][1:-1]>P['ABC'][x][:-2])&(P['ABC'][x][1:-1]>P['ABC'][x][2:])&(P['ABC'][x][1:-1]>.05*pk)).sum())
        print(f'  x {x}: peak P_ABC {pk:.3e} | max|I2|/peak {i2/pk:.2e} | max|I3|/peak {i3/pk:.2e} | I3/I2 {i3/i2 if i2 else np.nan:.2e} | ΣI3/ΣP_ABC {I3.sum()/P["ABC"][x].sum():+.2e} | maxima of P_ABC {nmax}')

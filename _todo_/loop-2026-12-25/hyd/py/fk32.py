import json,sys
import numpy as np
# g(r) = (births of − by creation − deaths of − at meetings) per − ray per tick, per shell; against the no-sender twin; fit A/r + C over r 2..12
def L(t): return json.load(open(f'fk_{t}.json'))
tw=L('Mn')
def g(d):
    R=d['rules']; i1=R.index('/M.1'); i2=R.index('/M.2')
    n=np.array(d['nm']); b=np.array(d['born'][i2]); de=np.array(d['died'][i1])
    return b/np.maximum(n,1), de/np.maximum(n,1), n
bt,dt,nt=g(tw)
for t in sys.argv[1:]:
    b,de,n=g(L(t)); dg=(b-de)-(bt-dt); r=np.arange(len(n))
    sel=(r>=2)&(r<=12)
    X=np.vstack([1/r[sel],np.ones(sel.sum())]).T; A,C=np.linalg.lstsq(X,dg[sel],rcond=None)[0]
    print(t,'n- per shell vs twin', [round(x/y,2) for x,y in zip(n[1:13],nt[1:13])])
    print('   birth rate', [round(x,4) for x in b[1:13]], '\n   twin      ', [round(x,4) for x in bt[1:13]])
    print('   death rate', [round(x,4) for x in de[1:13]], '\n   twin      ', [round(x,4) for x in dt[1:13]])
    print('   Δg(r)', [round(x,4) for x in dg[1:13]], f'  fit A {A:.4f} C {C:.5f}')

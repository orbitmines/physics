import json,sys
import numpy as np
def L(t): return json.load(open(f'fk_{t}.json'))
def g(d):
    R=d['rules']; i1=R.index('/M.1'); i2=R.index('/M.2'); n=np.array(d['nm']); return np.array(d['born'][i2])/np.maximum(n,1), np.array(d['died'][i1])/np.maximum(n,1), n
a,tw=sys.argv[1],sys.argv[2]
b,de,n=g(L(a)); bt,dt,nt=g(L(tw)); dg=(b-de)-(bt-dt); r=np.arange(len(n)); lo,hi=[int(x) for x in (sys.argv[3] if len(sys.argv)>3 else "2,9").split(",")]; sel=(r>=lo)&(r<=hi)
A,C=np.linalg.lstsq(np.vstack([1/r[sel],np.ones(sel.sum())]).T,dg[sel],rcond=None)[0]
print(a,'vs',tw,'n- ratio',[round(x/y,2) for x,y in zip(n[1:10],nt[1:10])]); print('  Δg ×1e3',[round(x*1e3,1) for x in dg[1:10]], f'A {A:.4f} C {C:.5f}')

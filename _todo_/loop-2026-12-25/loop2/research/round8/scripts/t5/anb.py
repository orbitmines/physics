import json,glob,numpy as np
# rows: A(fx fy fz in out) B(fx fy fz in out); toward the other: A +fx, B -fx. Windows of t (rows start at t0 = 40)
W=[(40,100),(100,200),(200,300)]
def load(f):
    d=json.load(open(f)); a=np.array(d['rows']); t=np.arange(len(a))+d['t0']; return d,a,t
for f in sorted(glob.glob('b_R*_s*.json')):
    d,a,t=load(f); out=[]
    for lo,hi in W:
        m=(t>=lo)&(t<hi); n=m.sum()
        if n<5: continue
        A=a[m,0]; B=-a[m,5]; out.append(f'[{lo},{hi}) A {A.mean():+6.2f}±{A.std()/np.sqrt(n):.2f} B {B.mean():+6.2f}±{B.std()/np.sqrt(n):.2f} inA {a[m,3].mean():.0f} outA {a[m,4].mean():.0f} outB {a[m,9].mean():.0f}')
    print(f, d.get('closed'), '\n   ', '\n    '.join(out))

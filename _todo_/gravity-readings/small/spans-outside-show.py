# Pull past the edge of a settled span, less the dark control: Newton keeps pull x R^2, a flat curve keeps pull x R
import sys,os,numpy as np
D=sys.argv[1];d={x[:-4]:np.loadtxt(D+'/'+x) for x in os.listdir(D) if x.endswith('.txt') and os.path.getsize(D+'/'+x)}
for n,N,dark in (('8','40','dark40'),('16','48','dark48')):
    v=[np.c_[d[f'n{n}_{s}'][:,0],d[f'n{n}_{s}'][:,1]-d[f'{dark}_{s}'][:,1]] for s in ('2','3') if f'n{n}_{s}' in d and f'{dark}_{s}' in d]
    if not v:continue
    v=np.vstack(v);print(f"\n{n} bodies, box {N}: R, pull (spread), pull x R, pull x R^2");m=[]
    for R in sorted(set(v[:,0])):
        x=v[v[:,0]==R,1];a,e=x.mean(),x.std(ddof=1)/len(x)**.5;m.append((R,a));print(f"  R {R:3.0f}: {a:+.5f} ({e:.5f})  {a*R:+.4f}  {a*R*R:+.3f}")
    m=np.array(m);print("  power in R between them: "+' '.join(f"{np.log(m[i+1,1]/m[i,1])/np.log(m[i+1,0]/m[i,0]):+.2f}" if m[i,1]*m[i+1,1]>0 else 'sign' for i in range(len(m)-1)))

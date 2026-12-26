import json,glob,numpy as np
def load(f):
    try: return np.array(json.load(open(f))['out'])
    except Exception: return None
def amp(pat):
    a=[x for x in (load(f) for f in glob.glob(pat)) if x is not None]
    if not a: return None,0
    return np.mean(a,0),len(a)
for LD in ['darkc','bounce','merge']:
  for lv in ['rays','field']:
    row=[]
    for L in [32,64,128,256]:
        m,n=amp(f'c2/{LD}_{lv}_{L}_*.json')
        if m is None: continue
        y=m[:,7]; t=m[:,0]; k=2*np.pi/L
        sel=(y>0.1*y[0])&(t>=3)
        if sel.sum()<5: sel=(t>=3)&(t<=40)
        c=np.polyfit(t[sel],np.log(np.abs(y[sel])),1); row.append((L,n,-c[0],k))
    if not row: continue
    s=' '.join(f'L{r[0]}(n{r[1]}): {r[2]:.4f}' for r in row)
    ks=np.array([r[3]**2 for r in row]); Gs=np.array([r[2] for r in row])
    fit=np.polyfit(ks,Gs,1) if len(ks)>=2 else [np.nan,np.nan]
    print(f'{LD:6s} {lv:5s} {s} | G = {fit[1]:.4f} + {fit[0]:.3f} k^2')

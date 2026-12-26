import json,glob,numpy as np,sys
def load(f):
    try: return np.array(json.load(open(f))['out'])
    except Exception: return None
for ch,ci in [('shear',12),('polt',14)]:
  for lv in ['rays','field']:
    row=[]
    for L in [16,32,64,128]:
        a=[x for x in (load(f) for f in glob.glob(f'c6/{ch}_{lv}_{L}_*.json')) if x is not None]
        if not a: continue
        m=np.mean(a,0); t=m[:,0]; yc=m[:,ci]; ys=m[:,ci+1]
        A=np.hypot(yc,ys); k=2*np.pi/L
        sel=(A>0.15*A[0])&(t>=1)
        if sel.sum()<4: sel=(t>=1)&(t<=8)
        G=-np.polyfit(t[sel],np.log(A[sel]),1)[0]
        ph=np.unwrap(np.arctan2(ys,yc)); w=np.polyfit(t[sel],ph[sel],1)[0]
        # also the longitudinal/density leakage: max |rc|
        row.append((L,len(a),G,w,k,A[0], np.abs(m[:12,1]).max()))
    if not row: continue
    s=' '.join(f'L{r[0]}(n{r[1]}): G {r[2]:.4f} w {r[3]:+.4f} A0 {r[5]:.3f}' for r in row)
    ks=np.array([r[4]**2 for r in row]); Gs=np.array([r[2] for r in row])
    fit=np.polyfit(ks,Gs,1) if len(ks)>=2 else [np.nan,np.nan]
    print(f'{ch:5s} {lv:5s} {s} | G = {fit[1]:.4f} + {fit[0]:.3f} k^2')

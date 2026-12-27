import json, numpy as np, glob
for f in sorted(glob.glob('/tmp/claude-1000/s/682900924797/scratchpad/hyd/pk/id_*.json')+glob.glob('/tmp/claude-1000/s/682900924797/scratchpad/hyd/pk/q_*.json')):
    d=json.load(open(f)); print('==', f.split('/')[-1], 'TREAD', d['TREAD'])
    base=None
    for k,runs in d['runs'].items():
        R=np.array(runs)  # seeds x ticks x cols
        N=R[:,:-1,0]; b=np.hypot(R[:,:,1],R[:,:,2],R[:,:,3])/R[:,:,0]
        sl=slice(1,7); Nn=N[:,0:6]
        per=lambda c: (R[:,1:7,c]/Nn).mean(1)
        ti,te,di,de=per(9),per(10),per(11),per(12)
        bh=b[:,1:7].mean()
        if base is None: base=(ti,te,di,de)
        r=lambda x,y: (x/np.where(y==0,np.nan,y))
        print(f"  kappa {k.split('@')[0]}: beta_h t0 {b[:,0].mean():.3f} t1-6 {bh:.3f} sqrt(1-b^2) {np.sqrt(1-bh**2):.3f} | internal trades/ray/tick {ti.mean():.5f} (ratio {np.nanmean(r(ti,base[0])):.3f})  external {te.mean():.4f} (ratio {np.nanmean(r(te,base[1])):.3f})  internal deaths {di.mean():.5f}  external deaths {de.mean():.4f}" + (f"  off-way {per(13).mean():.4f}" if R.shape[2] > 13 else ''))

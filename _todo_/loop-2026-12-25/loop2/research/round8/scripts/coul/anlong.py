# slope from the long box-52 runs: odd = (like - unlike)/2 per 10-tick window; plateau by decelerating increments
import json,numpy as np,os
H={}
for R in [10,14,20]:
    for q in [1,-1]:
        f=f'c52l_R{R}_{q}.json' if R!=10 else f'c52_R10_{q}.json'
        if os.path.exists(f) and os.path.getsize(f): H[(R,q)]=np.array(json.load(open(f))['hist'])
for R in [10,14,20]:
    if (R,1) in H and (R,-1) in H:
        o=(H[(R,1)]-H[(R,-1)])/2; inc=np.diff(o[::3]); r=inc[-1]/inc[-2] if len(inc)>1 and inc[-2] else np.nan
        plat=o[-1]+inc[-1]*r/(1-r) if 0<r<1 else np.nan
        print(f'R{R}: odd last {o[-1]:.3e}, last increment ratio {r:.2f}, extrapolated plateau {plat:.3e}')

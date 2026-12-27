import json, sys, glob, numpy as np
pre = sys.argv[1] if len(sys.argv) > 1 else 'G'
for m in 'abc':
    print(f'== reading {m}')
    for tag in ['rest', 'R8', 'R12', 'd05', 'd10', 'r24', 'R8x24']:
        try: d = json.load(open(f'{pre}_{m}_{tag}.json'))
        except Exception: continue
        out = []
        for r in d['res']:
            R = np.array([row[:7] for row in r['rows']], float); t, x, sp, cl = R[:, 0], R[:, 1], R[:, 4], R[:, 5]
            lo = 85 if tag.startswith('d') else 45
            k = t >= lo; v = np.polyfit(t[k], x[k], 1)[0]
            out.append((v, x[-1], sp[-1], cl[-1], R[-1, 2], R[-1, 3]))
        o = np.array(out)
        print(f'  {tag:6}: v_x after t{lo} {o[:,0].mean():+.4f} ± {o[:,0].std(ddof=1)/np.sqrt(len(o)) if len(o)>1 else 0:.4f} | x at t200 {o[:,1].mean():+.2f} (y {o[:,4].mean():+.2f}, z {o[:,5].mean():+.2f}) | spread {o[:,2].mean():.2f} | closed lit {o[:,3].mean():.0f}')

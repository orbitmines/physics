import json,math,os
bs=['.03','.1','.3']
def load(v):
    p=(lambda b: f'data/far_field_b{b}.json') if v=='G' else (lambda b: f'data/v/far_field_v{v}_b{b}.json')
    return {b:json.load(open(p(b))) for b in ['0']+bs if os.path.exists(p(b))}
for v in ['G','2','12']:
    d=load(v)
    if len(d)<4: print(v,'missing'); continue
    c=d['0']['shells']
    print(f'== {v}: empty dark {c["8"]["dark"]:.5f} lit {c["8"]["lit"]:.5f} made {c["8"]["made"]:.4f}')
    for nm in ['headR','dark','made']:
        row=[]
        for k in [6,8,10,12,15]:
            D=[d[b]['shells'][str(k)][nm]-c[str(k)][nm] for b in bs]
            sl=[math.log(D[i+1]/D[i])/math.log(float(bs[i+1])/float(bs[i])) if D[i]*D[i+1]>0 else float('nan') for i in range(2)]
            row.append(f'R{k}: R²Δ(.1) {k*k*D[1]:+.3e} sl {sl[0]:.2f}/{sl[1]:.2f}')
        print(' ',nm,' | '.join(row))

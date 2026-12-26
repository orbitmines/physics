import json,math
bs=['.03','.1','.3']; d={b:json.load(open(f'data/far_field_b{b}.json')) for b in ['0']+bs}
for nm in ['dark','lit','made','inR','headR']:
    print(f'== {nm}: R, then Δ (b .03 .1 .3), R²·Δ at .1, slopes .03->.1 .1->.3, drift(.1)')
    for k in range(3,21):
        c=d['0']['shells'][str(k)]; D=[d[b]['shells'][str(k)][nm]-c[nm] for b in bs]
        sl=[math.log(D[i+1]/D[i])/math.log(float(bs[i+1])/float(bs[i])) if D[i]*D[i+1]>0 else float('nan') for i in range(2)]
        print(f' {k:2d} '+' '.join(f'{x:+.2e}' for x in D)+f'  R²Δ {k*k*D[1]:+.2e}  slopes {sl[0]:.2f} {sl[1]:.2f}  drift {d[".1"]["shells"][str(k)][nm+"Trend"]-c[nm+"Trend"]:+.1e}')

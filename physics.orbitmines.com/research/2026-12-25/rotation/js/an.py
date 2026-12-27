# differential (source on - source dark) at the dim test bodies, by R and brightness; log-log slopes in b; plateau check
import json,glob,sys,math,re
lev=sys.argv[1] if len(sys.argv)>1 else 'field'; N=sys.argv[2] if len(sys.argv)>2 else '36'
d={}
for f in glob.glob(f'data/{lev}_N{N}_R*_b*.json'):
    m=re.search(r'_R(\d+)_b([\d.]+)\.json',f); j=json.load(open(f)); d[(int(m[1]),m[2])]=j
Rs=sorted({k[0] for k in d}); bs=sorted({k[1] for k in d if k[1]!='0'},key=float)
keys=['dark','held','inN','inR','pull']
for R in Rs:
    if (R,'0') not in d: continue
    c=d[(R,'0')]; print(f'R {R}: control dark {c["dark"]:.5f} held {c["held"]:.4f} inN {c["inN"]:.4f} inR {c["inR"]:.2e} pull {c["pull"]:.3e}')
    prev=None
    for b in bs:
        if (R,b) not in d: continue
        j=d[(R,b)]; D={k:j[k]-c[k] for k in keys}
        acc=j['acc']; tr=[(sum(a[i] for a in acc[-2:])-sum(a[i] for a in acc[:2]))/2 for i in range(5)]
        s=''
        if prev:
            s='  slopes '+' '.join(f'{k} {math.log(abs(D[k])/abs(prev[1][k]))/math.log(float(b)/float(prev[0])):.2f}' if D[k]*prev[1][k]>0 else f'{k} sign' for k in keys)
        print(f'  b {b:>4}: '+' '.join(f'{k} {D[k]:+.3e}' for k in keys)+f'  gN {D["pull"]/j["weighsB"]:+.3e}  drift(pull) {tr[4]:+.1e}'+s)
        prev=(b,D)

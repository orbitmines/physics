import json,math,sys,glob
rows=[json.loads(l) for f in sys.argv[1:] for l in open(f) if l.strip()]
for d in rows:
    e=d['excess']
    xs=[k for k in range(2,22) if e[k]>0.003]
    lam=float('nan')
    if len(xs)>3:
        ys=[math.log(e[k]) for k in xs]; n=len(xs); mx=sum(xs)/n; my=sum(ys)/n
        lam=-1/(sum((x-mx)*(y-my) for x,y in zip(xs,ys))/sum((x-mx)**2 for x in xs))
    b=d.get('BODY',0)
    past=sum(e[b+2:b+12])/10 if b else None
    before=sum(e[max(1,b-8):b-1])/max(1,len(e[max(1,b-8):b-1])) if b else None
    print(f"{d['TH']} {d.get('GEO','EVEN24'):10s} P{d['PER']} fill{d.get('FILL',1)} body{b}  sent {d['sentPerTickPerPoint']:.3f}  e-fold {lam:5.1f}" + (f"  past/before body {past/before:.3f}" if b else ''))

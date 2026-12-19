import json,sys,math
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
for tc in(.5,.2):
    q=[r for r in R if r.get('half')==200 and r['tc']==tc];H=200;X=[];print('trade',tc,'runs',len(q))
    for i,x in enumerate(q[0]['r']):
        hs=[];sz=[]
        for r in q:
            f=r['F'][i];on=sum(f[H-60:H])/60;off=sum(f[2*H-60:])/60;g=[sum(f[max(0,t-2):t+3])/len(f[max(0,t-2):t+3]) for t in range(H)];sz.append(on-off);hs.append(next((t for t in range(H) if g[t]-off>(on-off)/2),H))
        m=sum(hs)/len(hs);print('  %.1f steps: size %.2f, half by tick %s'%(x/3**.5,sum(sz)/len(sz),hs))
        if 3<x/3**.5<13:X.append((math.log(x),math.log(m)))
    mx=sum(a for a,_ in X)/len(X);my=sum(b for _,b in X)/len(X);print('  half-time goes as R to the %.2f (1 travels, 2 seeps), 3 to 13 steps'%(sum((a-mx)*(b-my) for a,b in X)/sum((a-mx)**2 for a,_ in X)))

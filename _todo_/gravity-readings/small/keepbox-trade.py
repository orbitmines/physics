import json,sys
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
for tc in sorted({r['tc'] for r in R},reverse=True):
    q=[r for r in R if r['tc']==tc];print('trade taken',tc,'| rho from',[(r['start'],round(r['rho'],4)) for r in q if r['start']>=0],'| pull',[(r['k'],[round(x,4) for x in r['folds']]) for r in q if 'folds' in r])
    for r in q:
        if r.get('half'):
            H=r['half'];o=[]
            for x,f in zip(r['r'],r['F']):
                on=sum(f[H-15:H])/15;off=sum(f[2*H-15:])/15;g=[sum(f[max(0,t-1):t+2])/len(f[max(0,t-1):t+2]) for t in range(H)];h=next((t for t in range(H) if g[t]-off>(on-off)/2),None);o.append('%.1f steps: %.2f by %s'%(x/3**.5,on-off,h))
            print('   lit at 0, size and tick of half:',' | '.join(o))

import json,sys,numpy as np
sys.path.insert(0,'/tmp/claude-1000/s/682900924797/scratchpad/hyd/py'); from subs import cycles
for n in sys.argv[1:]:
    try: rs=json.load(open(f'/tmp/claude-1000/s/682900924797/scratchpad/hyd/rsnap_{n}.json'))
    except Exception as e: print(n,'not done'); continue
    cyc=cycles(rs[0]); row=[]
    for t in [int(x) for x in __import__("os").environ.get("TT","22,48,60,70,80,100,110").split(",")]:
        if str(t) not in rs[0]['pairlog2']: continue
        W=[sum(all(r['pairlog2'][str(t)][i][0]>6 and r['pairlog2'][str(t)][i][1]>6 for i in c) for c in cyc) for r in rs]
        jw=np.mean([next(x['jw'] for x in r['rows'] if x['t']==t) for r in rs])
        row.append(f't{t}:{np.mean(W):5.1f}±{np.std(W)/np.sqrt(len(W)):.1f}/{jw:5.0f}')
    print(f'{n:<4}',len(rs),' '.join(row))

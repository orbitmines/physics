import json,sys,math
src=open('keepbox-ways.py').read();exec(src[src.index('def box'):src.index('R=[]')]);import itertools
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
for r in sorted((r for r in R if 'folds' in r and r['n2']==102),key=lambda r:(-r['p'],-r['s'],r['d'])):
    b=box(r['d'],r['N']);q=r['folds'];f=(q[0]+q[2])/2;e=math.hypot(q[1],q[3])/2;print(r['d'],'R %.1f'%math.sqrt(sum(x*x for x in r['d'])),['even','odd'][sum(r['d'])%2],'p',r['p'],'s',r['s'],'on p %+.5f±%.5f on s %+.5f±%.5f | both, over Newton %.3f±%.3f'%(*q,f/b,e/b))
A=[r for r in R if r.get('half')]
if A:
    H=A[0]['half'];M=len(A[0]['ph'])
    for i in range(M):
        hs=[];sz=[]
        for r in A:
            f=r['ph'][i];on=sum(f[H-20:H])/20;off=sum(f[2*H-20:])/20;g=[sum(f[max(0,t-1):t+2])/len(f[max(0,t-1):t+2]) for t in range(H)];sz.append(on-off);hs.append(next((t for t in range(H) if g[t]-off>(on-off)/2),None))
        print('lit at 0: R %.1f size'%A[0]['F'][i][0],[round(x,1) for x in sz],'half of it at tick',hs)

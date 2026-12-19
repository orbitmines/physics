import json,math,collections
F=collections.defaultdict(list);P=collections.defaultdict(list)
for l in open('jf.out'):
    r=json.loads(l)
    if 'out' in r:F[r['W']].append(r['out'])
    else:P[r['W']].append(r)
for W in sorted(F):
    for i in range(len(F[W][0])):
        v=[o[i] for o in F[W]];S=sum(x['S'] for x in v)/len(v);ds=[x['M']/x['S'] if x['S'] else 0 for x in v];u=v[0]['u'];b=[sum(x['bins'][j] for x in v)/len(v) for j in range(13)]
        print(f"W{W} t {u}: surplus a side {S:.1f} of {u*.1:.0f} sent | mean distance/t {sum(x['M'] for x in v)/sum(x['S'] for x in v)/u:+.3f} (seeds {' '.join('%+.2f'%(d/u) for d in ds)}) | points by distance/t in .1 steps: "+" ".join(f"{x:.1f}" for x in b))
f=lambda v:(sum(v)/len(v),math.sqrt(sum((x-sum(v)/len(v))**2 for x in v)/(len(v)-1)/len(v)))
for W in sorted(P):
    H=[];L=[];dif=[]
    for r in P[W]:
        h,l=('ona','onb') if r['sa']==.2 else ('onb','ona');w=[i for i,g in enumerate(r['gap']) if g>15];x=sum(r[h][i][0] for i in w)*50;y=sum(r[l][i][0] for i in w)*50;H.append(x);L.append(y);dif.append(x-y)
    print(f"W{W} taken while apart: heavy %.2f±%.2f light %.2f±%.2f difference %+.2f±%.2f ({len(H)} runs)"%(*f(H),*f(L),*f(dif)))

import json,sys,collections,statistics as st
G=collections.defaultdict(lambda:collections.defaultdict(list))
for l in open(sys.argv[1]):
    r=json.loads(l);G[(r['turn'],r['place'],r['gate'],r['block'],r['pts'],r['N'])][r['p']].append(r)
for k,g in sorted(G.items()):
    z=g[0]
    for p in sorted(g):
        if p==0:continue
        n=min(len(z),len(g[p]));R=g[p][0]['r'];row=[]
        for i in range(len(R)):
            d=[x['F'][i]-st.mean(y['F'][i] for y in z) for x in g[p]];e=(st.variance(d)/len(d)+(st.variance([y['F'][i] for y in z])/len(z)))**.5
            row.append("%.1f: %.2f±%.2f"%(R[i],st.mean(d),e))
        print("turn %d place %d gate %d block %d pts %d N %d"%k,"p",p,"rho",round(st.mean(x['rho'] for x in g[p]),4),"|"," ".join(row))

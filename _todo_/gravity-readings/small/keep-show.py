import json,sys,collections
G=collections.defaultdict(dict)
for l in open(sys.argv[1]):
    r=json.loads(l);G[(r['turn'],r['place'],r['gate'],r['block'],r['pts'])][(r['p'],r['start'],r['shuffle'])]=r
for k,g in sorted(G.items()):
    a,b,m,q=g[(0,.02,0)],g[(0,.6,0)],g[(0,.3,1)],g[(1,.3,0)]
    print(['straight','trade   ','keep    '][k[0]],['own ','next'][k[1]],['point','line '][k[2]],['lost','pair','all '][k[3]] if k[1] else '-   ','pts' if k[4] else '   ',"rho %.3f %.3f shuffled %.3f again %.2f"%(a['rho'],b['rho'],m['rho'],b['again']),'| through r',[round(x,2) for x in q['F'][::2]])

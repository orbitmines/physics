import json,sys,math
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
nm=lambda r:"%s creates %d gate %d em %s N %d"%(['straight','G turn  ','keep    '][r['turn']],r['makes'],r['gate'],['own ','next'][r['em']],r['N'])
for r in sorted(R,key=lambda r:(r['turn'],r['makes'],r['gate'],r['em'],r['N'],'F' not in r,r['k'],r['p'],r['s'])):
    if 'F' in r:print(nm(r),'p',r['p'],'rho %.4f flux (box taken off)'%r['rho'],' '.join('%.0f:%.2f'%(x,f[0]/(1-4/3*math.pi*x**3/r['N']**3)) for x,f in zip(r['r'],r['F']) if 4/3*math.pi*x**3/r['N']**3<.6))
    else:print(nm(r),'k',r['k'],'p',r['p'],'s',r['s'],'| folds: on p %+.5f±%.5f on s %+.5f±%.5f | meets: on p %+.5f on s %+.5f ±%.5f'%(*r['folds'],r['meets'][0],r['meets'][2],r['meets'][3]))

import sys;sys.path.insert(0,'py');from load import *
for lm in ['00','10','11','20','21','32']:
    t,r,G=load(lm)
    # amplitude over r per tau; centroid radius per tau; total
    tot=np.abs(G).sum(1)
    print(lm,'taus',t[0],t[-1],'shape',G.shape)
    for k in [0,1,2,3,5,10,20,40,59]:
        g=G[k]; nz=g!=0
        cen=(np.abs(g)*r).sum()/np.abs(g).sum()
        sc=np.sum(np.diff(np.sign(g[nz]))!=0)
        print(f'  tau {t[k]:2d} sum {g.sum():+.3e} |.| {tot[k]:.3e} centroid {cen:.2f} signchanges {sc}  g(1)={g[10]:+.2e} g(3)={g[30]:+.2e} g(6)={g[60]:+.2e}')

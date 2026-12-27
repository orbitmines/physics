import sys;sys.path.insert(0,'py');from load import *
for lm in ['00','10','20']:
    t,r,G=load(lm)
    for a,b in [(20,40),(40,59)]:
        ratio=G[b]/G[a]; sel=(r<8)&(G[a]!=0)
        lam=-np.log(ratio[sel])/(t[b]-t[a])
        print(lm,f'tau {t[a]}->{t[b]} local decay rate by r:', ' '.join(f'{x:.1f}:{y:.3f}' for x,y in zip(r[sel][::6],lam[::6])))

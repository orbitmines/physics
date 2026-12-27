import sys;sys.path.insert(0,'py');from load import *
P=20
print('|G_hat(l, tone)| at the nucleus edge (r 0.8-1.3), relative to l=0 DC')
ref=None
for lm in ['00','10','11','20','21','32']:
    t,r,G=load(lm); sel=(r>.8)&(r<1.3)
    row=[]
    for k in range(5):
        w=2*np.pi*k/P; F=(G[:,sel]*np.exp(-1j*w*t)[:,None]).sum(0).mean(); row.append(F)
    if ref is None: ref=abs(row[0])
    print(lm,' '.join(f'{abs(x)/ref:.3f}' for x in row),'  phase(rad)',' '.join(f'{np.angle(x):+.2f}' for x in row))

import sys;sys.path.insert(0,'py');from load import *
w=np.linspace(0,np.pi,400); ref=None
for lm in ['00','10','11','20','21','32']:
    t,r,G=load(lm); sel=(r>.8)&(r<1.6)&(np.abs(G).max(0)<.3)
    g=np.median(G[:,sel],axis=1)
    H=np.abs((g[None,:]*np.exp(-1j*w[:,None]*t[None,:])).sum(1))
    if ref is None: ref=H[0]
    pk=w[np.argmax(H)]; mono=np.all(np.diff(H)<=1e-12*H[0])
    print(f'{lm}: steady return {H[0]/ref:.3f}, |return| largest at period {"steady" if pk==0 else 2*np.pi/pk}, falls monotonically with frequency: {mono}; at period 20: {H[np.argmin(abs(w-2*np.pi/20))]/ref:.3f}, period 10: {H[np.argmin(abs(w-2*np.pi/10))]/ref:.3f}, period 4: {H[np.argmin(abs(w-2*np.pi/4))]/ref:.3f}; g(tau) sign changes: {int(np.sum(np.diff(np.sign(g[1:]))!=0))}')

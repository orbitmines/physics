import sys;sys.path.insert(0,'py');from load import *
P=20
for lm in ['00','10','20','32']:
    t,r,G=load(lm); sel=(r>.9)&(r<9)
    A=np.zeros((sel.sum(),P))
    for k,tt in enumerate(t): A[:,(-tt)%P]+=G[k,sel]
    E=A.sum(1)
    for name,M in [('raw',A),('/E',A/np.abs(E)[:,None])]:
        U,s,Vt=np.linalg.svd(M,full_matrices=False)
        rs=r[sel]
        nodes=[int(np.sum(np.diff(np.sign(U[:,i]))!=0)) for i in range(6)]
        # dominant tone of each right singular vector
        tone=[int(np.argmax(np.abs(np.fft.rfft(Vt[i])))) for i in range(6)]
        print(lm,name,'sv/sv0',np.round(s[:7]/s[0],4),'radial sign changes of modes',nodes,'tone',tone)

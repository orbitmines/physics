import sys;sys.path.insert(0,'py');from load import *
P=20
for lm in ['00','10','20','21','32']:
    t,r,G=load(lm); l=int(lm[0])
    print('l',lm)
    for k in range(0,6):
        w=2*np.pi*k/P; F=(G*np.exp(-1j*w*t)[:,None]).sum(0)
        sel=(r>1.5)&(r<6.5)&(np.abs(F)>0)
        y=np.log(np.abs(F[sel])*r[sel]); ph=np.unwrap(np.angle(F[sel]))
        a=-np.polyfit(r[sel],y,1)[0]; b=-np.polyfit(r[sel],ph,1)[0]
        kap=a+1j*b; k2=kap**2
        print(f'  tone {k} w={w:.3f}  decay {a:.3f}/step  phase {b:.3f} rad/step  kappa^2 = {k2.real:+.3f} {k2.imag:+.3f}i   radial wavelength {2*np.pi/b if b else np.inf:.1f}')

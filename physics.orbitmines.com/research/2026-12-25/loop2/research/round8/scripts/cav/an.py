import json,numpy as np
from scipy.optimize import curve_fit
osc=lambda t,g,w: np.exp(-g*t)*np.cos(w*t)
for E in ['qo','qa']:
  print('==', E, '(qo = own-ways, qa = as written)')
  for N in [8,12,16,24]:
    d=json.load(open(f'cav_{E}_N{N}.json')); T,MS=d['T'],d['MS']
    out=[]
    for blk,name in [(1,'jx'),(2,'jy')]:
      for m in range(1,min(MS,4)+1):
        a=np.array(d['re'][blk*MS+m-1])+1j*np.array(d['im'][blk*MS+m-1]); a-=a.mean()
        L=40; ac=np.array([np.mean(a[:T-l]*np.conj(a[l:])).real for l in range(L)]); ac/=ac[0]; t=np.arange(L)
        sp=np.abs(np.fft.rfft(np.concatenate([ac,ac[:0:-1]]).real)); fr=np.fft.rfftfreq(2*L-1)*2*np.pi; pk=fr[1+np.argmax(sp[1:])]
        k=2*np.pi*m/N
        try: (g,w),_=curve_fit(osc,t,ac,p0=[.2,.8*k],bounds=([0,0],[5,4])); res=np.sum((ac-osc(t,g,w))**2)
        except Exception: g=w=res=np.nan
        out.append(f'{name} n{m} k{k:.2f}: ω {w:.2f} (ω/k {w/k:.2f}) Q {w/g if g>0 else np.inf:.1f} res {res:.2f} | FFT peak {pk:.2f}')
    print(f' L {N}:\n   '+'\n   '.join(out))

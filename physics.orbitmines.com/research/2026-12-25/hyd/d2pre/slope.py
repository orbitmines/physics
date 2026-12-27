import json, numpy as np, sys
for f in sys.argv[1:]:
    d=json.load(open(f)); N,MS=d['N'],d['MS']; P=N**3
    re=np.array(d['re']); im=np.array(d['im'])
    pw=(re**2+im**2).mean(1)/P; pj=pw[MS:2*MS]; k=2*np.pi*np.arange(1,MS+1)/N
    s=np.polyfit(np.log(k),np.log(pj),1)[0]; s2=np.polyfit(np.log(k[3:]),np.log(pj[3:]),1)[0]
    print(f.split('/')[-1], 'P_j(k):',' '.join('%.2f'%x for x in pj), ' slope all %.2f  slope k>=.8 %.2f'%(s,s2))

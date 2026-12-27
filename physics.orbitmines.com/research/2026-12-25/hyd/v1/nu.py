import json, numpy as np, os
for t in ['sh1','sh2','sh4']:
    f=f'/tmp/claude-1000/s/682900924797/scratchpad/hyd/v1/{t}.json'
    if not os.path.getsize(f): continue
    d=json.load(open(f)); o=d['out']; ts=np.array([x['t'] for x in o]); a=np.array([x['amp'] for x in o])
    k=2*np.pi*d['M']/d['L']; m=(ts>=4)&(ts<=30)&(a>0); G=-np.polyfit(ts[m],np.log(a[m]),1)[0]
    print(t,'k',round(k,3),'amp',' '.join(f'{x:.3g}' for x in a[[0,1,2,5,10,15]]),'Gamma',round(G,4),'nu=G/k^2',round(G/k**2,3))
for t in ['r4s05','r4s10','r6s05','r6s10','r6c2']:
    d=json.load(open(f'/tmp/claude-1000/s/682900924797/scratchpad/hyd/v1/{t}.json')); o=d['out']; ts=np.array([x['t'] for x in o]); c=np.array([x['circ'] for x in o]); xc=np.array([x['xc'] for x in o])
    m=(ts>=2)&(ts<=16); tau=-1/np.polyfit(ts[m],np.log(c[m]),1)[0]
    print(t,'R0',d['R0'],'core',d['A'],'s',d['S'],'circ0',round(c[0],3),'tau_circ',round(tau,2),'xc t10',xc[ts==10][0],'t60',xc[-1],'Hx',o[0]['H'][0],'->',o[-1]['H'][0])

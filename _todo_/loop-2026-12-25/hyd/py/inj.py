import json,numpy as np,sys
for tag in sys.argv[1:]:
    d=json.load(open(f'inj_{tag}.json'));NB=d['bin']['NB'];RM=d['bin']['RM'];r=(np.arange(NB)+.5)/NB*RM
    ts=sorted(map(int,d['resp']));R=d['resp']
    net=lambda t,a: np.array(R[str(t)][a+'plus'])-np.array(R[str(t)][a+'minus'])
    tot=lambda t,a: np.array(R[str(t)][a+'plus'])+np.array(R[str(t)][a+'minus'])
    vol=4*np.pi*r**2*(RM/NB)
    print('==',tag,'bins with points', np.sum(np.array(R[str(ts[0])]['fplus'])!=0))
    bk=d['back'][str(ts[-1])]; bgnet=np.array(bk['bp'])-np.array(bk['bm'])-(np.array(bk['op'])-np.array(bk['om']))
    bgtot=np.array(bk['bp'])+np.array(bk['bm'])-(np.array(bk['op'])+np.array(bk['om']))
    print(' steady nucleus: net polarity excess by r', ' '.join(f'{x:.1f}:{y:+.3f}' for x,y in zip(r[::6],bgnet[::6])))
    print(' steady nucleus: total ray excess by r  ', ' '.join(f'{x:.1f}:{y:+.3f}' for x,y in zip(r[::6],bgtot[::6])))
    print(' vacuum ray density (O) by r            ', ' '.join(f'{x:.1f}:{y:.3f}' for x,y in zip(r[::6],(np.array(bk['op'])+np.array(bk['om']))[::6])))
    for a,name in [('f','free'),('d','on nucleus')]:
        s=[ (net(t,a)*vol).sum() for t in ts]; s2=[(tot(t,a)*vol).sum() for t in ts]
        print(f' {name:11s} total net polarity at t', ' '.join(f'{t}:{v:+.4f}' for t,v in zip(ts[::6],s[::6])))
        print(f' {name:11s} total rays added   at t', ' '.join(f'{t}:{v:+.4f}' for t,v in zip(ts[::6],s2[::6])))
        a1,b1=70,89
        n1,n2=net(a1,a),net(b1,a); ok=(n1!=0)&(np.sign(n1)==np.sign(n2))
        rate=np.where(ok,-np.log(np.abs(n2/np.where(n1==0,1,n1)))/(b1-a1),np.nan)
        print(f' {name:11s} local decay rate of net polarity t{a1}->{b1}:', ' '.join(f'{x:.1f}:{y:.3f}' for x,y in zip(r[2::5],rate[2::5])))
        print(f' {name:11s} net polarity profile t60:', ' '.join(f'{x:.1f}:{y:+.2e}' for x,y in zip(r[2::5],net(60,a)[2::5])))

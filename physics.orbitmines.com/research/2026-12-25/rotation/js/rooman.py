import json,sys,math
L=sys.argv[1]; bs=sys.argv[2:]
d={b:json.load(open(f'data/room_{L}_b{b}.json')) for b in ['0']+bs}
snaps=sorted(d['0']['snaps'],key=int)
for t in snaps:
    c=d['0']['snaps'][t]
    print(f't {t}: empty room/point', ' '.join(f'{x:.2f}' for x in c['room'][2:]), ' rate', ' '.join(f'{x:.3f}' for x in c['rate'][2:]))
    for b in bs:
        s=d[b]['snaps'][t]; dr=[s['room'][k]-c['room'][k] for k in range(len(c['room']))]
        print(f'   b {b:>4} Δroom', ' '.join(f'{x:+.3f}' for x in dr[2:]), '  Δroom/t', ' '.join(f'{x/int(t):+.2e}' for x in dr[2:]), '  Δrate', ' '.join(f"{s['rate'][k]-c['rate'][k]:+.1e}" for k in range(2,len(c['room']))))
# brightness slopes of Δroom at last snap
t=snaps[-1]; c=d['0']['snaps'][t]
for i in range(1,len(bs)):
    a,b=bs[i-1],bs[i]; ra=[d[a]['snaps'][t]['room'][k]-c['room'][k] for k in range(len(c['room']))]; rb=[d[b]['snaps'][t]['room'][k]-c['room'][k] for k in range(len(c['room']))]
    print(f'slope {a}->{b} at t {t}:', ' '.join(f'{math.log(rb[k]/ra[k])/math.log(float(b)/float(a)):.2f}' if ra[k]*rb[k]>0 else 'sign' for k in range(2,len(c['room']))))

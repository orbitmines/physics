import json,sys,numpy as np
def cycles(r0):
    nx=r0['lnext']; nl=len(nx); seen=set(); cyc=[]
    for i in range(nl):
        if i in seen: continue
        c=[i]; cur,sd=i,0
        while True:
            for _ in range(2): j,js=nx[cur][sd]; cur,sd=j,1-js
            if cur==i: break
            c.append(cur)
        cyc.append(c); seen.update(c)
    return cyc
if __name__=='__main__':
    for f in sys.argv[1:]:
        r0=json.load(open(f))[0]; cyc=cycles(r0); out=[]
        for t in sorted(int(t) for t in r0['pairlog2']):
            st=r0['pairlog2'][str(t)]; out.append((t,sum(all(st[i][0]>6 and st[i][1]>6 for i in c) for c in cyc)))
        print(f, ' '.join(f'{t}:{w}' for t,w in out if t%4==0))

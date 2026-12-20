# One way of the pulse of keeppulse.c, straight rays: lines do not touch, so a line alone is exact. G: creation asks the line 0 opened and landed, 1 opened. PM 1: opposite rays landing on one point go.
# Two bodies on it, R apart, sending a pair at chance p, s a tick. Out: share of places not as the empty pulse has them past the body (dev), net rays outward there (net), fold of body 2 toward 1 a tick (pull).
# argv 2: 1 = each way lit by its own chance (/S.1), 0 = the pair together
import numpy as np,sys,json
IND=int(sys.argv[2]) if len(sys.argv)>2 else 0
def run(G,PM,p,s,R,L=1600,T=3000,K=600,seed=1,win=400):
    q=np.random.default_rng(seed);r=np.ones((K,L),bool);l=r.copy();a=L//4;b=a+R;pl=[];dv=nt=0.;c=0;at=a-20   # read 20 places left of body 1, away from body 2
    for t in range(T):
        if t>=T-win:
            pl.append(((r[:,b-1]&l[:,b]).astype(int)-(r[:,b]&l[:,b+1])).mean(1) if 0 else (r[:,b-1]&l[:,b]).astype(float)-(r[:,b]&l[:,(b+1)%L]))
            e=r[:,L-1-a//2].mean()>.5  # far off: the empty pulse
            dv+=((r[:,at]!=e).mean()+(l[:,at]!=e).mean())/2;nt+=l[:,at].mean()-r[:,at].mean();c+=1
        br=np.roll(r,1,1)&~l;bl=np.roll(l,-1,1)&~r
        if PM:x=br&bl;br&=~x;bl&=~x
        F=~(r|l) if G else ~(r|l|br|bl)
        F&=~(np.roll(br,-1,1)|np.roll(bl,1,1));br|=np.roll(F,1,1);bl|=np.roll(F,-1,1)
        for i,w in ((a,p),(b,s)):
            if w>0:x=q.random(K)<w;br[:,i]|=x;bl[:,i]|=(q.random(K)<w) if IND else x
        r,l=br,bl
    P=np.array(pl).mean(0);return dict(ind=IND,G=G,PM=PM,p=p,s=s,R=R,dev=dv/c,net=nt/c,pull=P.mean(),se=P.std()/K**.5)
if __name__=="__main__":
    k=int(sys.argv[1]);J=[(G,PM,p,0,20) for G in (0,1) for PM in (0,1) for p in (.0003,.001,.003,.01,.03,.1,.3,.7,1)]+[(G,PM,p,s,R) for G in (0,1) for PM in (0,1) for s in (.01,.1) for p in (0,.003,.01,.03,.1,.3) for R in (20,21)]
    for j in J[k::6]:print(json.dumps(run(*j)),flush=True)

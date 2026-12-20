# cloud.c: what the stream does to a body that speeds up, over what it does to one going steadily at the same speeds. A body's own cloud helping would show as a ratio growing as 1/a (or a^-2/3 where the cloud spreads).
import json,numpy as np
R={}
for l in open('cloud.results.jsonl'):
    r=json.loads(l);R[r['a'],r['v'],r['J']]=np.array(r['f'])
V=[0,.1,.2,.3,.4,.5]
def resp(a,v,s):return (R[a,v,s]-R[a,v,0.])/s          # what the stream adds, per unit of stream
for s in (.02,-.02):
    st=[resp(0,v,s)[120:240].mean() for v in V];print("stream",s,"steady, v",V,"adds",np.round(st,4))
    for a in (.01,.005,.0025,.00125):
        f=resp(a,0,s);T=len(f);h=T//5;out=[]
        for k in range(1,5):
            t=np.arange(k*h,(k+1)*h);out.append(f[t].mean()/np.interp(a*t,V,st).mean())
        print(f"   a {a:.5f}: ratio to steady, v {.1:.1f}-{.5:.1f} by fifths",np.round(out,3))
print("push on itself, no stream: steady",[round(float(R[0,v,0.][120:240].mean()),5) for v in V]," over v",[round(float(R[0,v,0.][120:240].mean()/v),4) for v in V[1:]])
for a in (.01,.005,.0025,.00125):
    f=R[a,0,0.];T=len(f);t=np.arange(T//5,T);st=[R[0,v,0.][120:240].mean() for v in V];print(f"   a {a:.5f}: {f[t].mean():.5f} against steady {np.interp(a*t,V,st).mean():.5f}")

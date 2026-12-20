import sys,glob,json,os,numpy as np
d={}
for f in glob.glob(sys.argv[1]+'/*.txt'):
    if os.path.getsize(f):r=json.load(open(f));d[r['EDGE'],r['LIT'],r['BACK'],r['p']]=r
P=sorted({k[3] for k in d});L=["its own point's ways","every way it holds","one point's worth, spread"]
print("points held (root mean square distance) | heading flowing out at each shell; power of it in brightness")
for k in sorted({k[:3] for k in d}):
    print(f"\nfolds over {'every edge it holds' if k[0] else 'its own edges'}; lights {L[k[1]]}; handed back {'where it creates' if k[2]==1 else 'only where all dark'}");q=None
    for p in P:
        r=d.get((*k,p))
        if not r:continue
        F=[x[1] for x in r['F']];o=F[-2];print(f"  p {p:4}: {r['held']:7.1f} ({r['r2']**.5:4.1f}) | "+' '.join(f"R{x[0]:.0f} {x[1]:8.3f}" for x in r['F'])+(f" | {np.log(o/q[1])/np.log(p/q[0]):+.2f}" if q and o*q[1]>0 else ''));q=(p,o)

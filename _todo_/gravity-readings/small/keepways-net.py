# the net heading a lone body keeps up, place by place: against distance and direction, over what Newton gives in the same closed box
import json,sys,math,itertools,statistics as st,collections
src=open('keepbox-ways.py').read();exec(src[src.index('def box'):src.index('R=[]')])
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)];N=R[0]['N'];C=collections.defaultdict(list)
for r in R:
    for x,y,z,n,j in r['net']:C[(x,y,z)].append((j,n))
P=[]
for k,v in C.items():
    r=math.sqrt(sum(a*a for a in k))
    if r<4 or r>N*.45:continue
    b=box(k,N)/(4*math.pi);P.append((r,k,st.mean(j for j,_ in v)/b,v[0][1],[j/b for j,_ in v],b))
print('ways',R[0]['ways'],'seeds',len(R),'rho',[r['rho'] for r in R]);fit=[]
for lo in range(4,int(N*.45),2):
    q=[p for p in P if lo<=p[0]<lo+2]
    if not q:continue
    w=sum(p[3] for p in q);per=[sum(p[3]*p[4][s] for p in q)/w for s in range(len(R))];m=st.mean(per);e=st.stdev(per)/len(per)**.5
    spread=(sum(p[3]*(p[2]-m)**2 for p in q)/w)**.5;noise=(sum(p[3]*st.variance(p[4])/len(R) for p in q)/w)**.5;rr=sum(p[3]*p[0] for p in q)/w;fit.append((math.log(rr),math.log(abs(m)),m/e))
    print('R %.1f: flux over Newton %.2f±%.2f | place to place ±%.0f%%, of which noise %.0f%%'%(rr,m,e,100*spread/m,100*noise/m),'| along (1,0,0) (1,1,0) (1,1,1):',[round(st.mean(p[2] for p in q if c(p[1])),1) if any(c(p[1]) for p in q) else None for c in(lambda k:k[1]==0 and k[2]==0,lambda k:k[0]==k[1] and k[2]==0,lambda k:k[0]==k[1]==k[2])])
for lo in(6,9):
    x=[f for f in fit if f[0]>math.log(lo)];s=sum(f[2]**2 for f in x);mx=sum(f[2]**2*f[0] for f in x)/s;my=sum(f[2]**2*f[1] for f in x)/s;d=sum(f[2]**2*(f[0]-mx)**2 for f in x);print('from R %d: goes as R^%.2f±%.2f'%(lo,-2+sum(f[2]**2*(f[0]-mx)*(f[1]-my) for f in x)/d,d**-.5))

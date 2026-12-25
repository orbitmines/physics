import numpy as np, itertools, json
phi=(1+5**.5)/2
def even_perms(v):
    out=[]
    for p in itertools.permutations(range(4)):
        inv=sum(1 for i in range(4) for j in range(i+1,4) if p[i]>p[j])
        if inv%2==0: out.append(tuple(v[i] for i in p))
    return out
V=set()
for i in range(4):
    for s in (1,-1): e=[0]*4; e[i]=s; V.add(tuple(e))
for s in itertools.product((.5,-.5),repeat=4): V.add(s)
for s in itertools.product((1,-1),repeat=3):
    base=(s[0]*phi/2,s[1]*.5,s[2]/(2*phi),0.0)
    for p in even_perms(base): V.add(tuple(round(x,9) for x in p))
V=np.array(sorted(V)); assert len(V)==120,len(V)
def edges(X,d):
    E=[]
    for i in range(len(X)):
        for j in range(i+1,len(X)):
            if abs(np.linalg.norm(X[i]-X[j])-d)<1e-6: E.append((i,j))
    return E
E600=edges(V,1/phi); print('600-cell', len(V), 'edges', len(E600))
# icosahedral geodesic sphere, frequency 2 (42 points)
ico=[]
for a,b in [(1,phi),(-1,phi),(1,-phi),(-1,-phi)]:
    ico+= [(0,a,b),(a,b,0),(b,0,a)]
ico=np.array(ico,float); ico/=np.linalg.norm(ico[0])
Ei=edges(ico,np.min([np.linalg.norm(ico[0]-ico[j]) for j in range(1,12)]))
pts=list(map(tuple,ico)); 
for i,j in Ei:
    m=(ico[i]+ico[j]); m/=np.linalg.norm(m); pts.append(tuple(m))
P2=np.array(pts); d=np.min([np.linalg.norm(P2[0]-P2[j]) for j in range(1,len(P2))])
E2=[(i,j) for i in range(len(P2)) for j in range(i+1,len(P2)) if np.linalg.norm(P2[i]-P2[j])<d*1.2]
print('geodesic S2', len(P2),'edges',len(E2))
ring=24; E1=[(i,(i+1)%ring) for i in range(ring)]
def spec(n,E):
    A=np.zeros((n,n))
    for i,j in E: A[i,j]=A[j,i]=1
    w,v=np.linalg.eigh(A); vals,cnt=np.unique(np.round(w,4),return_counts=True); return A,list(zip(vals[::-1],cnt[::-1]))
for name,n,E in [('S3 600-cell',120,E600),('S2 geodesic',len(P2),E2),('S1 ring',ring,E1)]:
    A,s=spec(n,E); print(name,'adjacency eigenvalues (multiplicity):',s)
json.dump({'S3':{'n':120,'E':E600,'X':V.tolist()},'S2':{'n':len(P2),'E':E2,'X':P2.tolist()},'S1':{'n':ring,'E':E1}},open('/tmp/claude-1000/s/682900924797/scratchpad/hyd/graphs.json','w'))

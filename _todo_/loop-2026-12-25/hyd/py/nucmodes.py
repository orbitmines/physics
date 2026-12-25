import json,numpy as np,sys
H='/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
g=json.load(open(H+'graphs.json'))['S3']; n=g['n']; A=np.zeros((n,n))
for i,j in g['E']: A[i,j]=A[j,i]=1
w,v=np.linalg.eigh(A); keys=np.round(w,3); spaces=[(k,v[:,keys==k]) for k in sorted(set(keys),reverse=True)]
for tag in sys.argv[1:]:
    R=json.load(open(H+f'nuc_{tag}.json'))['rows']
    print('==',tag,' share of the nucleus pattern in each 600-cell family (eigenvalue x multiplicity)')
    print('   tick  total   '+'  '.join(f'{k:+.2f}x{V.shape[1]}' for k,V in spaces[:9]))
    for t in [10,20,24,25,26,28,30,35,39,40,41,42,45,50,55,60]:
        if str(t) not in R: continue
        x=np.array(R[str(t)]['v']); tot=np.sum(x**2)
        print(f'   {t:4d} {x.sum():8.1f}  '+'  '.join(f'{np.sum((x@V)**2)/tot:9.4f}' for k,V in spaces[:9]))

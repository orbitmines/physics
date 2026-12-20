import json,os,sys,numpy as np
D=sys.argv[1];print("skin: held as number^1.5, edge (root mean square) as number^.5; filled ball: 1 and .33")
for p in sys.argv[2:]:
    q=None
    for n in (1,2,4,8,16,32):
        f=f"{D}/p{p}_{n}.txt"
        if not os.path.exists(f) or not os.path.getsize(f):continue
        r=json.load(open(f));h,e,F=r['held'],r['r2']**.5,np.array(r['F'])
        print(f"p {p} bodies {n}: held {h:7.1f}, edge {e:5.2f}, outflow "+' '.join(f"{x:.1f}" for x in F[:,1])+(f"\n     powers: held {np.log2(h/q[0]):+.2f}, edge {np.log2(e/q[1]):+.2f}, outflow by shell "+' '.join(f"{x:+.2f}" for x in np.log2(F[:,1]/q[2])) if q else ''));q=(h,e,F[:,1])
        l=f"{D}/p{p}_{n}.log"
        if os.path.exists(l):print("     held by tick",open(l).read())

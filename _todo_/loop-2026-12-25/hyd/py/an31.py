import json,sys
# per pair a,b (b the twin): box charge and charge within r6 per window; pol flux difference per shell; charge drift v = qflux/q per shell
def J(t): return json.load(open(f'rsnap_{t}.json'))[0]
args=sys.argv[1:]
for pr in args:
    a,b=pr.split(',') if ',' in pr else (pr,None)
    A=J(a)['shellAcc']; B=J(b)['shellAcc'] if b else None
    print('==',a,'vs',b)
    for k,S in enumerate(A):
        if not S: continue
        T=B[k] if B else None
        box=round(sum(x[2] for x in S)); r6=round(sum(x[2] for x in S[:7]))
        tb=(round(sum(x[2] for x in T)),round(sum(x[2] for x in T[:7]))) if T else ''
        pf=[round((S[i][1]-(T[i][1] if T else 0))/256) for i in range(13)]
        v=[round(S[i][3]/256/S[i][2],3) if abs(S[i][2])>20 else None for i in range(13)]
        vt=[round(T[i][3]/256/T[i][2],3) if T and abs(T[i][2])>20 else None for i in range(13)]
        print(f' w{k} charge box/r6 {box}/{r6}  twin {tb}')
        print(f'    pflux-twin {pf}')
        print(f'    q drift v_r {v}')
        if T: print(f'    twin v_r    {vt}')

import json,sys
# two clouds: + at x=-5, - at x=+5 (op), or both + (like). Report count, mean x of + and of -, separation, mean |x|
for t in sys.argv[1:]:
    r=json.load(open(f'rsnap_{t}.json'))[0]; c=r['qcen']
    ts=[5,10,20,40,60,80,120,160]
    out=[]
    for k in ts:
        v=c.get(str(k))
        if not v: continue
        pp,px,pa,mm,mx,ma=v
        out.append(f"t{k}: +{pp} x{px:+.2f} |x|{pa:.2f}" + (f"  -{mm} x{mx:+.2f}  sep {mx-px:.2f}" if mm else ""))
    print('==',t); print('\n'.join('   '+o for o in out))

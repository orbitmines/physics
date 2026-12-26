import json,sys
# enclosed lattice polarity (col 0) and charge (col 2), and pol flux (1), charge flux (3), per window; units /256 for flux, raw for counts
def load(t):
    return json.load(open(f'rsnap_{t}.json'))[0]
for tag in sys.argv[1:]:
    a=load(tag); b=None
    try: b=load(tag+'0')
    except Exception: pass
    print('==',tag, 'minus twin' if b else '(no twin)')
    for k,S in enumerate(a['shellAcc']):
        T=b['shellAcc'][k] if b else None
        for col,name in [(0,'pol enc'),(2,'chg enc')]:
            Q=0;out=[]
            for i in range(13):
                Q+=S[i][col]-(T[i][col] if T else 0); out.append(round(Q))
            print(f' w{k} {name}',out)
        print(f' w{k} pflux  ',[round((S[i][1]-(T[i][1] if T else 0))/256,1) for i in range(13)])
        print(f' w{k} qflux  ',[round((S[i][3]-(T[i][3] if T else 0))/256,1) for i in range(13)])

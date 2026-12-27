import json,sys
L=sys.argv[1]; bs=sys.argv[2:]
d={b:json.load(open(f'data/shell_{L}_b{b}.json'.replace('_b','_N28_b') if False else f'data/shell_{L}_N28_b{b}.json')) for b in ['0']+bs}
for nm in ['dark','lit','made','inR','fromDark']:
    print(nm, 'control: '+' '.join(f"{d['0']['shells'][str(k)][nm]:.4f}" for k in range(2,10)))
    for b in bs:
        print('   b',b,' '.join(f"{d[b]['shells'][str(k)][nm]-d['0']['shells'][str(k)][nm]:+.2e}({(d[b]['shells'][str(k)][nm+'Se']**2+d['0']['shells'][str(k)][nm+'Se']**2)**.5:.0e})" for k in range(2,10)))

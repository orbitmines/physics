import json,sys
R=[json.loads(l) for l in open(sys.argv[1])]
for r in sorted((r for r in R if r['T']<10000),key=lambda r:(r['lit'],r['points'],r['W'],r['start'])):print("creation lights %-4s points %-3s ways %-3d start %-5s derived %.4f measured %.4f | a point that fired fires again next tick %.3f"%(r['lit'],r['points'],r['W'],r['start'],r['rho0'],r['rho'],r['again']))
for r in sorted((r for r in R if r['T']>=10000),key=lambda r:(r['lit'],r['points'],r['p'])):print("8 ways, lights %-4s points %-3s body %.2f a way: net rays outward on its line at 1..5 steps"%(r['lit'],r['points'],r['p']),r['J'],"again",r['again'])

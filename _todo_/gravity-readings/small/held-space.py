import json,glob,sys
d=sys.argv[1]
def me(x):
  m=sum(x)/len(x);return m,(sum((a-m)**2 for a in x)/len(x)/(len(x)-1))**.5
for p in sys.argv[2:]:
  R=[json.load(open(f)) for f in sorted(glob.glob(f'{d}/{p}_*.json'))]
  print('p',p,len(R),'seeds: pull toward the body from held space, every tick folded')
  P=[[r['held'][b][2][0] for r in R] for b in range(12)]
  print('  pull   ',' '.join('R%d %+.4f(%.4f)'%((b+1,)+me(P[b])) for b in range(12)))
  print('  R2pull ',' '.join('R%d %+.2f(%.2f)'%((b+1,)+tuple((b+1)**2*v for v in me(P[b]))) for b in range(2,12)))
  print('  folded ',' '.join('R%d %.3f(%.3f)'%((b+1,)+me([r['held'][b][0][0] for r in R])) for b in range(12)))
  for lo,hi in((3,6),(6,9),(9,12)):print('  R%d-%d mean R2pull %+.3f +- %.3f'%((lo+1,hi)+me([sum((b+1)**2*P[b][s] for b in range(lo,hi))/(hi-lo) for s in range(len(R))])),end='')
  print()

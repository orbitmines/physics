import math,json,sys,glob
def erfc(x): return math.erfc(x)
def images(R,L):
    a=5.6/L; F=0.0; n=range(-3,4)
    for i in n:
      for j in n:
        for k in n:
          v=[R-L*i,-L*j,-L*k]; d=math.sqrt(sum(c*c for c in v))
          if d<1e-9: continue
          g=erfc(a*d)+2*a*d/math.sqrt(math.pi)*math.exp(-a*a*d*d); F+=v[0]/d**3*g
    for i in n:
      for j in n:
        for k in n:
          if not(i or j or k): continue
          kv=[2*math.pi*c/L for c in (i,j,k)]; k2=sum(c*c for c in kv)
          g=4*math.pi/L**3/k2*math.exp(-k2/(4*a*a))*math.sin(kv[0]*R); F+=kv[0]*g
    return F*R*R
rows={}
for f in glob.glob('n3_*.jsonl'):
    for l in open(f):
        try: d=json.loads(l)
        except: continue
        rows.setdefault((d['read'],d['L']),[]).append((d['R'],d['gamma']))
for key in sorted(rows):
    rs=sorted(rows[key]); L=key[1]
    out=[]
    for i,(R,g) in enumerate(rs):
        im=images(R,L); G=-g*R*R/im
        sl='' if i==0 else ' slope %.2f'%(-math.log(abs(g/rs[i-1][1]))/math.log(R/rs[i-1][0]))
        sl2='' if i==0 else ' corr.slope %.2f'%(-math.log((abs(g)/im)/(abs(rs[i-1][1])/images(rs[i-1][0],L)))/math.log(R/rs[i-1][0]))
        out.append(f'R{R}: γ {g:.3e} img {im:.3f} Gbar∝ {G*1e6:.3f}{sl}{sl2}')
    print(key, ' | '.join(out))

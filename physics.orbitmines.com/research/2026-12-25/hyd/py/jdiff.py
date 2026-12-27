import json,sys
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2])); out=[]
def walk(x,y,p):
    if isinstance(x,dict):
        for k in set(x)|set(y or {}): walk(x.get(k),(y or {}).get(k),p+'.'+k)
    elif isinstance(x,list):
        if not isinstance(y,list) or len(x)!=len(y): out.append((p,'len',None)); return
        for i,(u,v) in enumerate(zip(x,y)): walk(u,v,p+f'[{i}]')
    elif isinstance(x,(int,float)) and isinstance(y,(int,float)) and not isinstance(x,bool):
        if x!=y: out.append((p,abs(x-y)/max(abs(x),abs(y),1e-30),(x,y)))
    elif x!=y: out.append((p,'str',None))
walk(a,b,'')
num=[o for o in out if isinstance(o[1],float)]
print('differences',len(out),'numeric',len(num),'max rel',max([o[1] for o in num] or [0]))
for o in sorted(num,key=lambda o:-o[1])[:5]: print(' ',o[0][:90],'%.2e'%o[1])
print('non-numeric:',[o[0][:60] for o in out if not isinstance(o[1],float)][:6])

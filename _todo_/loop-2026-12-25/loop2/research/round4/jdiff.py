import json,sys
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2])); tol=float(sys.argv[3]) if len(sys.argv)>3 else 1e-6
out=[]
def walk(x,y,path):
    if isinstance(x,dict) and isinstance(y,dict):
        for k in set(x)|set(y):
            if k in ('made','text'): continue
            if k not in x or k not in y: out.append((path+'/'+k,'missing')); continue
            walk(x[k],y[k],path+'/'+k)
    elif isinstance(x,list) and isinstance(y,list):
        if len(x)!=len(y): out.append((path,f'len {len(x)} vs {len(y)}')); return
        for i,(u,v) in enumerate(zip(x,y)): walk(u,v,f'{path}[{i}]')
    elif isinstance(x,(int,float)) and isinstance(y,(int,float)):
        if abs(x-y)>tol*max(1e-12,abs(x),abs(y)): out.append((path,f'{x:.6g} -> {y:.6g} ({(y-x)/abs(x)*100 if x else float("inf"):+.2f}%)'))
    elif x!=y: out.append((path,f'{str(x)[:40]} -> {str(y)[:40]}'))
walk(a,b,'')
print(len(out),'differences'); [print(p,d) for p,d in out[:int(sys.argv[4]) if len(sys.argv)>4 else 60]]

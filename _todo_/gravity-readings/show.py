import json,sys
t=open(sys.argv[1]).read().split('\n');print(len(t)-1,[l[:300] for l in t if l and l[0]!='{'][:5])
r=[json.loads(l) for l in t if l[:1]=='{' and l.endswith('}')];r.sort(key=lambda x:(x['fail'],x['cfg'],x['S']))
for x in r:print(x['fail'],x['cfg'],'S',x['S'],x['failed'],'vc',x['circle speed'],'coast',x['coasts (speed gained a lap)'],'mass',x['goes as both masses'],'eq',x['equal and opposite'],'|',x.get('orbit closes'),'|',x['falls as 1/R'][1])

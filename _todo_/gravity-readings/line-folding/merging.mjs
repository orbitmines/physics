// LINES TIED BY FOLDING. A place on a line belongs to a point; a point holds places on several lines (its axes). Folding an edge makes its two points one, axes of both. Creation asks the whole point.
// back: two = becomes two points, every axis in both | hand = as many points as give each W axes again | one = lights every axis and stays one point
const a=Object.fromEntries(process.argv.slice(2).map(q=>q.split("=")));const W=+(a.W??2),K=+(a.K??32),N=+(a.N??500),T=+(a.T??1600),back=a.back??"two",mix=+(a.mix??.2),n=+(a.n??0),MAX=+(a.max??300000);
let s=+(a.seed??1)*7919+13;const q=()=>{s=(s*48271)%2147483647;return s/2147483647};
let id=0;const par=[];const find=x=>{while(par[x]!=x){par[x]=par[par[x]];x=par[x]}return x};const fresh=()=>{par.push(par.length);return par.length-1};
const shuffle=v=>{for(let i=v.length-1;i>0;i--){const j=Math.floor(q()*(i+1));[v[i],v[j]]=[v[j],v[i]]}return v};
let X=Array.from({length:K},()=>({r:new Array(N).fill(0),l:new Array(N).fill(0),p:new Array(N)}));
{const all=[];for(let k=0;k<K;k++)for(let i=0;i<N;i++)all.push([k,i]);shuffle(all);for(let j=0;j<all.length;j+=W){const p=fresh();for(const[k,i]of all.slice(j,j+W))X[k].p[i]=p}}
for(const x of X){for(let j=0;j<Math.round(mix*N);j++){x.r[Math.floor(q()*N)]++;x.l[Math.floor(q()*N)]++}const c=n*N,w=Math.floor(c)+(q()<c%1?1:0);for(let j=0;j<w;j++)x.r[Math.floor(q()*N)]++}
const bal=()=>X.reduce((c,x)=>c+2*x.r.length-x.r.reduce((u,v)=>u+v,0)-x.l.reduce((u,v)=>u+v,0),0);const b0=bal(),h=[];let dead="";
for(let t=0;t<T&&!dead;t++){const busy=new Uint8Array(par.length);for(const x of X)for(let i=0;i<x.r.length;i++)if(x.r[i]||x.l[i])busy[x.p[i]]=1;
 let made=0,fold=0;const Y=[];for(const x of X){const z=x.r.length,m=new Int32Array(z),r=new Int32Array(z),l=new Int32Array(z);let b=-1;for(let i=0;i<z;i++)m[i]=z>1?Math.min(x.r[i],x.l[(i+1)%z]):0;for(let i=0;i<z;i++){r[(i+1)%z]+=x.r[i]-m[i];const p=(i+z-1)%z;l[p]+=x.l[i]-m[p];if(!m[p]&&b<0)b=i}
  if(b<0){dead="a line folded whole";break}const y={r:[],l:[],p:[]};for(let c=0;c<z;){const i=(b+c)%z;let u=r[i],v=l[i],e=1,p=x.p[i];while(e<z-c&&m[(b+c+e-1)%z]){const j=(b+c+e)%z;u+=r[j];v+=l[j];const A=find(p),B=find(x.p[j]);if(A!=B)par[B]=A;busy[A]=1;p=A;e++}fold+=e-1;y.r.push(u);y.l.push(v);y.p.push(p);c+=e}Y.push(y)}
 if(dead)break;const pts=new Map();Y.forEach((y,k)=>{for(let i=0;i<y.r.length;i++){const p=find(y.p[i]);y.p[i]=p;let o=pts.get(p);if(!o)pts.set(p,o={busy:0,at:[]});if(y.r[i]||y.l[i])o.busy=1;o.at.push([k,i])}});
 for(const[p,o]of pts){if(busy[p])o.busy=1}
 const map=new Map(),nid=()=>{map.set(id,id);return id++};id=0;let deg2=0,slots=0,biggest=0;const L=new Map(),Rr=new Map();const named=new Map();
 for(const[p,o]of pts){const d=o.at.length;deg2+=d*d;slots+=d;if(d>biggest)biggest=d;if(o.busy){named.set(p,nid());continue}
  const key=([k,i])=>k*1e7+i;if(back=="one"){const c=nid();for(const e of o.at){L.set(key(e),c);Rr.set(key(e),c)}}
  else if(back=="two"){const c=nid(),f=nid();for(const e of o.at){const g=q()<.5;L.set(key(e),g?c:f);Rr.set(key(e),g?f:c)}}
  else{const cnt=Math.max(2,Math.round(2*d/W)),ids=Array.from({length:cnt},nid);const half=shuffle(o.at.flatMap(e=>[[0,e],[1,e]]));half.forEach(([w,e],j)=>(w?Rr:L).set(key(e),ids[j%cnt]))}}
 X=Y.map((y,k)=>{const o={r:[],l:[],p:[]};for(let i=0;i<y.r.length;i++){const e=k*1e7+i;if(L.has(e)){o.r.push(0,1);o.l.push(1,0);o.p.push(L.get(e),Rr.get(e));made++}else{o.r.push(y.r[i]);o.l.push(y.l[i]);o.p.push(named.get(y.p[i]))}}return o});
 par.length=0;for(let i=0;i<id;i++)par.push(i);const P=X.reduce((c,x)=>c+x.r.length,0);h.push([P/(K*N),made/slots,fold/slots,slots/pts.size,deg2/slots,biggest/slots]);if(P>MAX)dead="ran away"}
const Z=h.length,f=x=>+x.toPrecision(5);const win=(x,y)=>{const w=h.slice(Math.floor(Z*x),Math.max(Math.floor(Z*x)+1,Math.floor(Z*y)));return w[0]?h[0].map((_,j)=>f(w.reduce((c,v)=>c+v[j],0)/w.length)):[]};
console.log(JSON.stringify({back,W,mix,n,seed:+(a.seed??1),ticks:Z,dead,kept:bal()-b0,early:win(.1,.2),mid:win(.4,.6),late:win(.8,1)}))

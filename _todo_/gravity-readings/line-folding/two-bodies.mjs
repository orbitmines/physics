// TWO BODIES, UNAVERAGED, settled vacuum. Closed lines long enough that nothing comes round the back within T. a and b on every line, gap d points at the start of sending; both points create as any other.
const a=Object.fromEntries(process.argv.slice(2).map(q=>q.split("=")));const W=+(a.W??2),K=+(a.K??64),N=+(a.N??1600),d=+(a.d??40),warm=+(a.warm??150),T=+(a.T??600),sa=+(a.sa??.1),sb=+(a.sb??.1),mix=+(a.mix??.2),bin=+(a.bin??50);
let z0=+(a.seed??1)*7919+13;const q=()=>{z0=(z0*48271)%2147483647;return z0/2147483647};
let X=Array.from({length:K},()=>{const r=new Array(N).fill(0),l=new Array(N).fill(0),b=new Array(N).fill(0);for(let j=0;j<mix*N;j++){r[Math.floor(q()*N)]++;l[Math.floor(q()*N)]++}return{r,l,b}});
const B=Math.ceil(T/bin),pb=Array.from({length:K},()=>new Array(B).fill(0)),pa=Array.from({length:K},()=>new Array(B).fill(0)),gap=new Array(B).fill(0),gn=new Array(B).fill(0);let merged=0;
for(let t=0;t<warm+T;t++){if(t==warm)for(const x of X){const c=Math.floor(x.r.length/2);x.b[c]=1;x.b[c+d+1]=2}
 const O=X,w0=t>=warm?Math.floor((t-warm)/bin):-1;X=O.map((x,k)=>{const z=x.r.length,m=new Array(z),r=new Array(z).fill(0),l=new Array(z).fill(0);for(let i=0;i<z;i++)m[i]=Math.min(x.r[i],x.l[(i+1)%z]);
  for(let i=0;i<z;i++){const p=(i+z-1)%z;r[(i+1)%z]+=x.r[i]-m[i];l[p]+=x.l[i]-m[p];if(x.b[i]&&w0>=0){const f=(m[i]?1:0)-(m[p]?1:0);if(x.b[i]&1)pa[k][w0]+=f;if(x.b[i]&2)pb[k][w0]-=f}}
  let b=0;while(m[(b+z-1)%z])b++;const y={r:[],l:[],b:[]};
  for(let c=0;c<z;){const i=(b+c)%z;let u=r[i],v=l[i],e=1,Q=x.b[i];while(e<z-c&&m[(b+c+e-1)%z]){const j=(b+c+e)%z;u+=r[j];v+=l[j];Q|=x.b[j];e++}
   let free=e==1&&!x.r[i]&&!x.l[i]&&!u&&!v;if(free)for(let w=1;w<W&&free;w++){const o=O[Math.floor(q()*K)],j=Math.floor(q()*o.r.length);if(o.r[j]||o.l[j])free=false}
   if(free&&Q){y.r.push(1);y.l.push(1);y.b.push(Q)}else if(free){y.r.push(0,1);y.l.push(1,0);y.b.push(0,0)}else{y.r.push(u);y.l.push(v);y.b.push(Q)}c+=e}
  if(w0>=0){const i=y.b.findIndex(v=>v&1),j=y.b.findIndex(v=>v&2);if(i==j)merged++;const L=y.b.length;gap[w0]+=((j-i+L)%L);gn[w0]++;if(q()<sa){y.r[i]++;y.l[i]++}if(q()<sb){y.r[j]++;y.l[j]++}}
  return y})}
const st=p=>Array.from({length:B},(_,w)=>{const v=p.map(x=>x[w]/bin),m=v.reduce((x,y)=>x+y,0)/K;return[m,v.reduce((x,y)=>x+(y-m)**2,0)/(K-1)/K]});
console.log(JSON.stringify({W,d,sa,sb,seed:+(a.seed??1),onb:st(pb),ona:st(pa),gap:gap.map((g,i)=>g/gn[i]),merged}));

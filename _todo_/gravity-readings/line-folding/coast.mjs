// UNAVERAGED PULL. Closed folding lines, whole point = W axes neutral together, settled; a stream of density n going right (its source is to the left); one body a line, sending a pair at chance s.
// folds on the body's two edges, left less right: + is toward the source. also rays met by it
const a=Object.fromEntries(process.argv.slice(2).map(q=>q.split("=")));const W=+(a.W??4),K=+(a.K??64),N=+(a.N??600),warm=+(a.warm??150),T=+(a.T??500),n=+(a.n??.1),sd=+(a.s??.1),makes=a.makes=="yes",mix=+(a.mix??.2);
const PAIR=a.pair??"run";const V=+(a.v??0),VR=a.step=='chance';let z0=+(a.seed??1)*7919+13;const q=()=>{z0=(z0*48271)%2147483647;return z0/2147483647};
let X=Array.from({length:K},()=>{const r=new Array(N).fill(0),l=new Array(N).fill(0),b=new Array(N).fill(0);b[0]=1;for(let j=0;j<mix*N;j++){r[Math.floor(q()*N)]++;l[Math.floor(q()*N)]++}for(let j=0;j<Math.round(Math.abs(n)*N);j++)(n>0?r:l)[Math.floor(q()*N)]++;return{r,l,b}});
const per=new Array(K).fill(0);let cnt=0,edge=0;
for(let t=0;t<warm+T;t++){const O=X;X=O.map((x,k)=>{const z=x.r.length,m=new Array(z),r=new Array(z).fill(0),l=new Array(z).fill(0);for(let i=0;i<z;i++)m[i]=Math.min(x.r[i],x.l[(i+1)%z]);const F=new Uint8Array(z);if(PAIR=="run"){for(let i=0;i<z;i++)F[i]=m[i]?1:0}else{const U=new Uint8Array(z),o=[];for(let i=0;i<z;i++)if(m[i])o.push(i);for(let i=o.length-1;i>0;i--){const j=Math.floor(q()*(i+1));[o[i],o[j]]=[o[j],o[i]]}for(const i of o){const j=(i+1)%z;if(!U[i]&&!U[j]){U[i]=U[j]=1;F[i]=1}else if(PAIR=="wait")m[i]=0}}
  for(let i=0;i<z;i++){const p=(i+z-1)%z;r[(i+1)%z]+=x.r[i]-m[i];l[p]+=x.l[i]-m[p];if(x.b[i]&&t>=warm){const f=F[p]-F[i];per[k]+=f;edge+=F[p]+F[i];if(!k)cnt++}}
  let b=0;while(b<z&&F[(b+z-1)%z])b++;if(b==z)throw"whole line folded";const y={r:[],l:[],b:[]};
  for(let c=0;c<z;){const i=(b+c)%z;let u=r[i],v=l[i],e=1,B=x.b[i];while(e<z-c&&F[(b+c+e-1)%z]){const j=(b+c+e)%z;u+=r[j];v+=l[j];B|=x.b[j];e++}
   let free=e==1&&!x.r[i]&&!x.l[i]&&!u&&!v;if(free&&!(B&&!makes))for(let w=1;w<W&&free;w++){const o=O[Math.floor(q()*K)],j=Math.floor(q()*o.r.length);if(o.r[j]||o.l[j])free=false}
   if(free&&B&&makes){y.r.push(1);y.l.push(1);y.b.push(1)}else if(free&&!B){y.r.push(0,1);y.l.push(1,0);y.b.push(0,0)}else{y.r.push(u);y.l.push(v);y.b.push(B)}c+=e}
  let i=y.b.indexOf(1),go=0;if(V&&t>=20){go=VR?(q()<V?1:0):(Math.floor((t+1)*V+k/K)-Math.floor(t*V+k/K));if(go){y.b[i]=0;i=(i+1)%y.b.length;y.b[i]=1}}if(!go&&q()<sd){y.r[i]++;y.l[i]++}return y})}
const v=per.map(x=>x/cnt),mean=v.reduce((x,y)=>x+y,0)/K,se=Math.sqrt(v.reduce((x,y)=>x+(y-mean)**2,0)/(K-1)/K);console.log(JSON.stringify({v:V,step:a.step??'even',pair:PAIR,W,makes,n,s:sd,seed:+(a.seed??1),pull:mean,se,edges:edge/K/cnt}));

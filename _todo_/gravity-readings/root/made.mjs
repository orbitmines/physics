// EXACT FOLDING LINES, started from the PULSE. A creating point asks W axes. New: opposite rays landing on ONE point.
// pm: no = both stay (as before) | grow = they cancel, the point stays | keep = they cancel and the point goes with them
// again: yes = a point neutral at the opening whose arrivals cancelled counts as neutral and creates
const a=Object.fromEntries(process.argv.slice(2).map(q=>q.split("=")));const W=+(a.W??4),K=+(a.K??32),N=+(a.N??1000),T=+(a.T??400),n=+(a.n??.01),pm=a.pm??"grow",again=a.again=="yes",way=a.way??"one",MAX=+(a.max??12000);
let z0=+(a.seed??1)*7919+13;const q=()=>{z0=(z0*48271)%2147483647;return z0/2147483647};
let X=Array.from({length:K},()=>{const r=new Array(N).fill(0),l=new Array(N).fill(0);const mx=+(a.mix??0);for(let j=0;j<mx*N;j++){r[Math.floor(q()*N)]++;l[Math.floor(q()*N)]++}const c=n*N,w=Math.floor(c)+(q()<c%1?1:0);for(let j=0;j<w;j++)((way=="one"||q()<.5)?r:l)[Math.floor(q()*N)]++;return{r,l}});const h=[];let dead="";
for(let t=0;t<T&&!dead;t++){const O=X;let made=0,fold=0,canc=0,pts=0;X=O.map(x=>{const z=x.r.length,m=new Array(z),r=new Array(z).fill(0),l=new Array(z).fill(0);for(let i=0;i<z;i++)m[i]=Math.min(x.r[i],x.l[(i+1)%z]);for(let i=0;i<z;i++){const p=(i+z-1)%z;r[(i+1)%z]+=x.r[i]-m[i];l[p]+=x.l[i]-m[p]}
 let b=0;while(b<z&&m[(b+z-1)%z])b++;if(b==z){dead="folded whole";return x}const y={r:[],l:[]};
 for(let c=0;c<z;){const i=(b+c)%z;let u=r[i],v=l[i],e=1;while(e<z-c&&m[(b+c+e-1)%z]){const j=(b+c+e)%z;u+=r[j];v+=l[j];e++}fold+=e-1;let k=0;if(pm!="no"){k=Math.min(u,v);u-=k;v-=k;canc+=k}
  let free=e==1&&!x.r[i]&&!x.l[i]&&!u&&!v&&(k==0||again);if(free)for(let w=1;w<W&&free;w++){const o=O[Math.floor(q()*K)],j=Math.floor(q()*o.r.length);if(o.r[j]||o.l[j])free=false}
  if(free){y.r.push(0,1);y.l.push(1,0);made++}else if(!(k&&pm=="keep"&&!u&&!v)){y.r.push(u);y.l.push(v)}c+=e}
 pts+=z;return y});let P=0,R=0,L=0,neu=0;for(const x of X){P+=x.r.length;for(let i=0;i<x.r.length;i++){R+=x.r[i];L+=x.l[i];if(!x.r[i]&&!x.l[i])neu++}}h.push([P/K/N,made/pts,fold/pts,canc/pts,neu/P,(R-L)/K/N,(R+L)/P]);if(P>MAX*K)dead="ran away"}
const w0=+(a.from??60),A=(h[w0][0]+h[w0-1][0])/2,B=(h[T-1][0]+h[T-2][0])/2;const w=h.slice(w0,T);const nn=w.reduce((s,v)=>s+v[5]/v[0],0)/w.length;
console.log(JSON.stringify({W,mix:+(a.mix??0),n0:n,n:nn,seed:+(a.seed??1),rate:Math.log(B/A)/(T-1-w0),dead}));

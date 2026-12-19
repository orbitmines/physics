// THE PHASE ARGUMENT, RUN. Pulsing vacuum that lasts (opposite rays landing on a point meet). Stream n from the left, body sending s (moves or sends, never both), stepping LEFT, toward the source.
// g=0: every line its own steady speed, spread evenly over 0..vm. g>0: every line speeds up 0..vm at g, over and over. same speeds, only the change differs.
const a=Object.fromEntries(process.argv.slice(2).map(q=>q.split("=")));const W=+(a.W??2),K=+(a.K??64),N=+(a.N??600),warm=+(a.warm??120),T=+(a.T??600),n=+(a.n??.02),sd=+(a.s??.1),pm=a.pm??"keep",g=+(a.g??0),vm=+(a.vm??.2),mix=+(a.mix??0);
let z0=+(a.seed??1)*7919+13;const q=()=>{z0=(z0*48271)%2147483647;return z0/2147483647};
let X=Array.from({length:K},()=>{const r=new Array(N).fill(0),l=new Array(N).fill(0),b=new Array(N).fill(0);b[N>>1]=1;for(let j=0;j<mix*N;j++){r[Math.floor(q()*N)]++;l[Math.floor(q()*N)]++}const c=n*N,w=Math.floor(c)+(q()<c%1?1:0);for(let j=0;j<w;j++)r[Math.floor(q()*N)]++;return{r,l,b}});
const per=new Array(K).fill(0),go=Array.from({length:K},(_,k)=>(k*.618)%1),ph=Array.from({length:K},(_,k)=>((k*7)%K+.5)/K);let cnt=0,neu=[],vs=0;
for(let t=0;t<warm+T;t++){const O=X;let ne=0,tot=0;X=O.map((x,k)=>{const z=x.r.length,m=new Array(z),r=new Array(z).fill(0),l=new Array(z).fill(0);for(let i=0;i<z;i++){m[i]=Math.min(x.r[i],x.l[(i+1)%z]);tot++;if(!x.r[i]&&!x.l[i])ne++}
  for(let i=0;i<z;i++){const p=(i+z-1)%z;r[(i+1)%z]+=x.r[i]-m[i];l[p]+=x.l[i]-m[p];if(x.b[i]&&t>=warm){per[k]+=(m[p]?1:0)-(m[i]?1:0);if(!k)cnt++}}
  let b=0;while(b<z&&m[(b+z-1)%z])b++;if(b==z)throw"folded whole";const y={r:[],l:[],b:[]};
  for(let c=0;c<z;){const i=(b+c)%z;let u=r[i],v=l[i],e=1,B=x.b[i];while(e<z-c&&m[(b+c+e-1)%z]){const j=(b+c+e)%z;u+=r[j];v+=l[j];B|=x.b[j];e++}
   let kk=0;if(pm!="no"){kk=Math.min(u,v);u-=kk;v-=kk}
   let free=e==1&&!x.r[i]&&!x.l[i]&&!u&&!v&&!kk;if(free)for(let w=1;w<W&&free;w++){const o=O[Math.floor(q()*K)],j=Math.floor(q()*o.r.length);if(o.r[j]||o.l[j])free=false}
   if(free&&B){y.r.push(1);y.l.push(1);y.b.push(1)}else if(free){y.r.push(0,1);y.l.push(1,0);y.b.push(0,0)}else if(!(kk&&pm=="keep"&&!u&&!v&&!B)){y.r.push(u);y.l.push(v);y.b.push(B)}c+=e}
  let i=y.b.indexOf(1);const V=g>0?((ph[k]*vm+g*t)%vm):ph[k]*vm;if(t>=warm)vs+=V/K;go[k]+=V;let mv=false;if(a.step=='chance'?q()<V:go[k]>=1){go[k]-=1;mv=true;const L=y.b.length;y.b[i]=0;i=(i+L-1)%L;y.b[i]=1}if(!mv&&q()<sd){y.r[i]++;y.l[i]++}return y});neu.push(ne/tot)}
const v=per.map(x=>x/cnt),mean=v.reduce((x,y)=>x+y,0)/K;let osc=0;for(let i=neu.length-100;i<neu.length;i++)osc+=Math.abs(neu[i]-neu[i-1])/100;
console.log(JSON.stringify({step:a.step??'even',W,pm,n,s:sd,g,vm,mix,seed:+(a.seed??1),pull:mean,osc,v:vs/T,size:X.reduce((c,x)=>c+x.r.length,0)/K/N}));

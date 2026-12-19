// LOCAL RESPONSE. K closed lines, points really folding. A fixed density of surplus rays (conserved). How much space is folded / made / netted a point a tick?
// turn: none | any (an unmet ray goes on along a random line, with chance) | fold (only at points with a fold on record)
const a=Object.fromEntries(process.argv.slice(2).map(q=>q.split("=")));const K=+(a.K??8),N0=+(a.N??4000),T=+(a.T??400),turn=a.turn??"none",block=(a.block??"yes")=="yes",way=a.way??"one",MAX=+(a.max??40000),pt=+(a.pt??.1);
let s=+(a.seed??1)*7919+13;const q=()=>{s=(s*48271)%2147483647;return s/2147483647};
const W=+(a.whole??1);let ALL=null;const others=()=>{for(let k=1;k<W;k++){const[R,L]=ALL[Math.floor(q()*K)],i=Math.floor(q()*R.length);if(R[i]||L[i])return false}return true};
function step(R,L,st){const n=R.length,m=new Int32Array(n);let met=0;for(let i=0;i<n;i++){m[i]=Math.min(R[i],L[(i+1)%n]);met+=m[i]}
 const r=new Int32Array(n),l=new Int32Array(n);for(let i=0;i<n;i++){r[(i+1)%n]+=R[i]-m[i];const p=(i+n-1)%n;l[p]+=L[i]-m[p]}
 // begin at an edge that does not fold
 let b=0;while(b<n&&m[(b+n-1)%n])b++;const oR=[],oL=[],oF=[];if(b==n)throw 'line all folded';let made=0,folded=0;
 for(let c=0;c<n;){let i=(b+c)%n,x=r[i],y=l[i],len=1;while(len<n-c&&m[(b+c+len-1)%n]){const j=(b+c+len)%n;x+=r[j];y+=l[j];len++}folded+=len-1;
  if(len==1&&!R[i]&&!L[i]&&(!block||(!x&&!y))&&(W==1||others())){oR.push(0+(block?0:0),1+x);oL.push(1+y,0);oF.push(0,0);made++}else{oR.push(x);oL.push(y);oF.push(len>1?1:0)}c+=len}
 st.met+=met;st.made+=made;st.folded+=folded;st.pts+=n;return[oR,oL,oF]}
export function run(n){const X=[];let tot=0;for(let k=0;k<K;k++){const R=new Array(N0).fill(0),L=new Array(N0).fill(0);const c=n*N0,w=Math.floor(c)+(q()<c%1?1:0);const mx=+(a.mix??0);if(mx){const z=Math.round(mx*N0);for(let j=0;j<z;j++){R[Math.floor(q()*N0)]++;L[Math.floor(q()*N0)]++}}for(let j=0;j<w;j++){const i=Math.floor(q()*N0);if(way=="one"||q()<.5)R[i]++;else L[i]++}X.push([R,L,new Array(N0).fill(0)])}
 const acc=[];for(let t=0;t<T;t++){const st={met:0,made:0,folded:0,pts:0};ALL=X.map(x=>x.slice());for(let k=0;k<K;k++)X[k]=step(...X[k].slice(0,2),st);
  if(turn!="none"){const mv=[];for(let k=0;k<K;k++){const[R,L,F]=X[k],z=R.length;for(let i=0;i<z;i++){const d=R[i]-L[i];if(Math.abs(d)&&!(R[i]&&L[i])&&(turn=="any"?q()<pt:F[i])){mv.push([k,i/z,d]);R[i]=0;L[i]=0}}}for(const[k,f,d]of mv){let u=Math.floor(q()*X.reduce((c,x)=>c+x[0].length,0)),k2=0;while(u>=X[k2][0].length){u-=X[k2][0].length;k2++}const i=u;if(q()<.5)X[k2][0][i]+=Math.abs(d);else X[k2][1][i]+=Math.abs(d)}}
  let P=0,sur=0,neu=0,ray=0,top=0;for(const[R,L]of X){P+=R.length;for(let i=0;i<R.length;i++){sur+=R[i]-L[i];ray+=R[i]+L[i];if(R[i]+L[i]>top)top=R[i]+L[i];if(!R[i]&&!L[i])neu++}}acc.push([P,st.made/st.pts,st.folded/st.pts,sur/P,neu/P,ray,top]);if(P>MAX*K)break}
 return acc}
const n=+a.n;const h=run(n),Z=h.length;const P=h.map(x=>x[0]);const rays=h.map(x=>x[5]);
const w=h.slice(Math.floor(Z*.75));const av=j=>w.reduce((u,v)=>u+v[j],0)/w.length;const z0=Math.floor(Z*.75);const g=Math.log((P[Z-1]+P[Z-2])/(P[z0]+P[z0-1]))/(Z-1-z0);
console.log(JSON.stringify({pt,n,seed:+(a.seed??1),ticks:Z,growth:g,size:w.reduce((u,v)=>u+v[0],0)/w.length/(K*N0),made:av(1),folded:av(2),neutral:av(4),raysPerPoint:rays[Z-1]/P[Z-1],top:h[Z-1][6],twoPminusRaysMoved:Math.max(...h.map(x=>Math.abs(2*x[0]-x[5]-(2*h[0][0]-h[0][5]))))}));
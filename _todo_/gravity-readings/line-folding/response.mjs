// LOCAL RESPONSE. K closed lines, points really folding. A fixed density of surplus rays (conserved). How much space is folded / made / netted a point a tick?
// turn: none | any (an unmet ray goes on along a random line, with chance) | fold (only at points with a fold on record)
const a=Object.fromEntries(process.argv.slice(2).map(q=>q.split("=")));const K=+(a.K??8),N0=+(a.N??4000),T=+(a.T??400),turn=a.turn??"none",block=(a.block??"yes")=="yes",way=a.way??"one",MAX=+(a.max??40000),pt=+(a.pt??.1);
let s=+(a.seed??1)*7919+13;const q=()=>{s=(s*48271)%2147483647;return s/2147483647};
const W=+(a.whole??1);let ALL=null;const others=()=>{for(let k=1;k<W;k++){const[R,L]=ALL[Math.floor(q()*K)],i=Math.floor(q()*R.length);if(R[i]||L[i])return false}return true};
const PAIR=a.pair??"run";function step(R,L,st){const n=R.length,m=new Int32Array(n);let met=0;for(let i=0;i<n;i++){m[i]=Math.min(R[i],L[(i+1)%n]);met+=m[i]}
 const F=new Uint8Array(n);if(PAIR=="run"){for(let i=0;i<n;i++)F[i]=m[i]?1:0}else{const U=new Uint8Array(n),o=[];for(let i=0;i<n;i++)if(m[i])o.push(i);for(let i=o.length-1;i>0;i--){const j=Math.floor(q()*(i+1));[o[i],o[j]]=[o[j],o[i]]}for(const i of o){const j=(i+1)%n;if(!U[i]&&!U[j]){U[i]=U[j]=1;F[i]=1}else if(PAIR=="wait")m[i]=0}}
 const r=new Int32Array(n),l=new Int32Array(n);for(let i=0;i<n;i++){r[(i+1)%n]+=R[i]-m[i];const p=(i+n-1)%n;l[p]+=L[i]-m[p]}
 // begin at an edge that does not fold
 let b=0;while(b<n&&F[(b+n-1)%n])b++;const oR=[],oL=[],oF=[];if(b==n)return[[1],[1],[0]];let made=0,folded=0;
 for(let c=0;c<n;){let i=(b+c)%n,x=r[i],y=l[i],len=1;while(len<n-c&&F[(b+c+len-1)%n]){const j=(b+c+len)%n;x+=r[j];y+=l[j];len++}folded+=len-1;
  if(len==1&&!R[i]&&!L[i]&&(!block||(!x&&!y))&&(W==1||others())){oR.push(0+(block?0:0),1+x);oL.push(1+y,0);oF.push(0,0);made++}else{oR.push(x);oL.push(y);oF.push(len>1?1:0)}c+=len}
 st.met+=met;st.made+=made;st.folded+=folded;st.pts+=n;return[oR,oL,oF]}
export function run(n){const X=[];let tot=0;for(let k=0;k<K;k++){const R=new Array(N0).fill(0),L=new Array(N0).fill(0);const c=n*N0,w=Math.floor(c)+(q()<c%1?1:0);const mx=+(a.mix??0);if(mx){const z=Math.round(mx*N0);for(let j=0;j<z;j++){R[Math.floor(q()*N0)]++;L[Math.floor(q()*N0)]++}}for(let j=0;j<w;j++){const i=Math.floor(q()*N0);if(way=="one"||q()<.5)R[i]++;else L[i]++}X.push([R,L,new Array(N0).fill(0)])}
 const acc=[];for(let t=0;t<T;t++){const st={met:0,made:0,folded:0,pts:0};ALL=X.map(x=>x.slice());for(let k=0;k<K;k++)X[k]=step(...X[k].slice(0,2),st);
  if(turn!="none"){const mv=[];for(let k=0;k<K;k++){const[R,L,F]=X[k],z=R.length;for(let i=0;i<z;i++){const d=R[i]-L[i];if(Math.abs(d)&&!(R[i]&&L[i])&&(turn=="any"?q()<pt:F[i])){mv.push([k,i/z,d]);R[i]=0;L[i]=0}}}for(const[k,f,d]of mv){const k2=Math.floor(q()*K),z=X[k2][0].length,i=Math.floor(f*z);if(q()<.5)X[k2][0][i]+=Math.abs(d);else X[k2][1][i]+=Math.abs(d)}}
  let P=0,sur=0,neu=0;for(const[R,L]of X){P+=R.length;for(let i=0;i<R.length;i++){sur+=R[i]-L[i];if(!R[i]&&!L[i])neu++}}acc.push([P,st.made/st.pts,st.folded/st.pts,sur/P,neu/P]);if(P>MAX*K)break}
 return acc}
const ns=a.n.split(",").map(Number);for(const n of ns){const h=run(n),Z=h.length;const wins=[];for(let t=T/64;t<T*.99;t*=2)wins.push([t,2*t]);const f=(j,[x,y])=>{const w=h.slice(Math.floor(x),Math.floor(y));return w.reduce((u,v)=>u+v[j],0)/w.length};const sz=w=>f(0,w)/(K*N0);
console.log(`pair ${PAIR} whole ${W} turn ${turn} mix ${a.mix} seed ${a.seed??1} n ${String(n).padEnd(6)} | made, by doubling time to ${T}: ${wins.map(w=>f(1,w).toFixed(5)).join(" ")} | folded ${f(2,wins.at(-1)).toFixed(5)} | size ${wins.map(w=>sz(w).toFixed(4)).join(" ")}`)}

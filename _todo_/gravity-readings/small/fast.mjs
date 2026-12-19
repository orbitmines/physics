// G's discrete rules, exact, on typed arrays, rays STRAIGHT. Three dimensions, W ways of one length (n2 = length squared). Outer layer kept as settled vacuum.
// /1 every edge with both ends lit meets; each standing point goes with its highest coin, a pair folds where both chose it, the hub drawn even; /c one step; /2 a point with nothing on it lights every way and one folded point stands again; /S.1
// light=next (as G writes it: the neighbour's ray) | own (the ray at its own point); makes=no (as G: a body's point never creates) | yes ; start=even (all dark) | mixed (each way lit at rho)
const a=Object.fromEntries(process.argv.slice(2).map(q=>q.split("=")));const N=+(a.N??24),n2=+(a.n2??3),T=+(a.T??1000),warm=+(a.warm??80),p=+(a.p??1),s=+(a.s??.2),k=+(a.k??2),light=a.light??"next",makes=a.makes??"no",start=a.start??"mixed",points=a.points??"no",lit=a.lit??"own";let fired=new Uint8Array(1),again=0,fires=0;
let z0=(+(a.seed??1)*2654435761+12345)>>>0;const q=()=>{z0=(z0+0x6D2B79F5)|0;let t=Math.imul(z0^z0>>>15,1|z0);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const off=[],m=Math.floor(Math.sqrt(n2));for(let x=-m;x<=m;x++)for(let y=-m;y<=m;y++)for(let z=-m;z<=m;z++)if(x*x+y*y+z*z==n2)off.push([x,y,z]);const W=off.length,opp=off.map(o=>W-1-off.indexOf(o));
const C=N**3,id=(x,y,z)=>x+N*(y+N*z),dl=off.map(o=>id(...o));
// points: those the bodies' line reaches through the ways (one parity class for 8 ways), inside; a layer m thick is the far vacuum
const inside=new Uint8Array(C),layer=[],pts=[],h=Math.floor(N/2),u=off[W-1],gap=u.map(x=>x*k);const A=[0,1,2].map(i=>h-Math.floor(gap[i]/2)),Bp=A.map((x,i)=>x+gap[i]);
const ok=(x,y,z)=>n2!=3||((x-A[0]-y+A[1])%2==0&&(y-A[1]-z+A[2])%2==0);
for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(ok(x,y,z)){const i=id(x,y,z);if(x<m||y<m||z<m||x>=N-m||y>=N-m||z>=N-m)layer.push(i);else{inside[i]=1;pts.push(i)}}
// the settled density these rules give with every way apart: what is lit against what meets, in the rules' order
let lo=1e-9,hi=.9;for(let i=0;i<200;i++){const r=(lo+hi)/2,r1=r-r*r,r2=points=="yes"?r1-r1*r1:r1,c=points=="yes"?((1-r1)**2+r1*r1)**(W/2):(1-r1)**W;r2+c*(lit=="own"?1:1-r2)>r?lo=r:hi=r}const rho=lo;
let R=off.map(()=>new Uint8Array(C)),Q=off.map(()=>new Uint8Array(C));if(start=="mixed")for(const r of R)for(const i of pts)r[i]=q()<rho?1:0;
const hub=new Int32Array(C).fill(-1),top=new Int32Array(C).fill(-1),prev=new Int32Array(C).fill(-1),next=new Int32Array(C).fill(-1),ch=new Int32Array(C).fill(-1),co=new Float64Array(C),busy=new Uint8Array(C);
const body=[id(...A),id(...Bp)],em=[p,s],un=Math.sqrt(n2),dir=u.map(x=>x/un);
const car=[0,0],sq=[0,0],J=new Float64Array(8);let rs=0,rn=0,hist=[];let ready=0;const B=8,blk=[[],[]];let bc=[0,0],bn=0;
for(let t=0;t<warm+T;t++){const on=t>=warm;
  for(const r of R)for(const i of layer)r[i]=q()<rho?1:0;
  // /1
  const ed=[];co.fill(-1);ch.fill(-1);
  for(let d=0;d<W/2;d++){const r=R[d],o=R[opp[d]],D=dl[d];for(const i of pts){const j=i+D;if(r[i]&&o[j]){r[i]=2;o[j]=2;if(hub[i]<0&&hub[j]<0&&inside[j]){const c=q();if(c>co[i]){co[i]=c;ch[i]=j}if(c>co[j]){co[j]=c;ch[j]=i}}}}
    for(const i of layer){const j=i+D;if(j>=0&&j<C&&inside[j]&&r[i]&&o[j]){o[j]=2}}}
  for(const i of pts){const j=ch[i];if(j>i&&ch[j]==i){const f=q()<.5,H=f?i:j,G=f?j:i;hub[G]=H;prev[G]=top[H];next[G]=-1;if(top[H]>=0)next[top[H]]=G;top[H]=G;
      for(let b=0;b<2;b++)if(G==body[b]&&on){const x=G%N,y=Math.floor(G/N)%N,z=Math.floor(G/N/N),X=H%N,Y=Math.floor(H/N)%N,Z=Math.floor(H/N/N);const v=((X-x)*dir[0]+(Y-y)*dir[1]+(Z-z)*dir[2])/un*(b?-1:1);car[b]+=v;sq[b]+=v*v;bc[b]+=v}
      if(G==body[0]||G==body[1]){/* the body goes with its point; held, it is put back on a standing one */const pr=prev[G];top[H]=pr;if(pr>=0)next[pr]=-1;hub[G]=-1}}}
  // /c, /4
  busy.fill(0);for(let d=0;d<W;d++){const r=R[d],g=Q[d],D=dl[d];g.fill(0);for(const i of pts){const x=r[i-D];if(x==1){g[i]=1;busy[i]=1}}}
  [R,Q]=[Q,R];
  if(points=="yes"){for(let d=0;d<W/2;d++){const r=R[d],o=R[opp[d]];for(const i of pts)if(r[i]&&o[i]){r[i]=0;o[i]=0}}busy.fill(0);for(let d=0;d<W;d++){const r=R[d];for(const i of pts)if(r[i])busy[i]=1}}
  // /2
  let nl=0;const back=[],F=[];if(fired.length<C)fired=new Uint8Array(C);for(const i of pts){if(busy[i]||(makes=="no"&&(i==body[0]||i==body[1])))continue;if(lit=="own")for(let d=0;d<W;d++)R[d][i]=1;F.push(i);const b=hub[i]<0?top[i]:i;if(b>=0)back.push(b)}
  if(lit=="next")for(const i of F)for(let d=0;d<W;d++)R[d][i+dl[d]]=1;
  if(on){for(const i of F)if(fired[i])again++;fires+=F.length}fired.fill(0);for(const i of F)fired[i]=1;
  for(const b of back)if(hub[b]>=0){const H=hub[b],pr=prev[b],nx=next[b];if(nx>=0)prev[nx]=pr;else top[H]=pr;if(pr>=0)next[pr]=nx;hub[b]=-1}
  // /S.1
  for(let b=0;b<2;b++)for(let d=0;d<W;d++)if(q()<em[b])R[d][body[b]+(light=="own"?0:dl[d])]=1;
  if(t%10==0||on){let n=0;for(let d=0;d<W;d++){const r=R[d];for(const i of pts)n+=r[i]}n/=pts.length*W;if(t%Math.ceil((warm+T)/8)==0)hist.push(+n.toFixed(4));if(on){rs+=n;rn++}}
  if(on){for(let j=1;j<=5;j++){const c=body[0]+j*dl[0],x=A[0]+j*off[0][0];if(inside[c])J[j]+=R[0][c]-R[W-1][c]}}}
console.log(JSON.stringify({W,n2,N,light,makes,start,points,p,s,k,T,seed:+(a.seed??1),carried:car.map(x=>x/T),err:sq.map(x=>Math.sqrt(x)/T),J:[...J].slice(1,6).map(x=>+(x/T).toFixed(4)),lit,again:+(again/fires).toFixed(3),perpt:+(fires/T/pts.length).toFixed(5),rho0:+rho.toFixed(4),rho:+(rs/rn).toFixed(4),hist}));

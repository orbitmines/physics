// PIPELINE: one reading of G's rules (one kind of ray, mean field, flat box) against every requirement. Prints one JSON line.
const a_=Object.fromEntries(process.argv.slice(2).map(q=>q.split("=")));
const cfg={move:a_.move??"straight",emit:a_.emit??"next",dark:a_.dark??"yes",step:a_.step??"glide",gain:a_.gain??"mass",DEG:+(a_.DEG??96)};
const ok={move:["straight","turn"],emit:["next","own"],dark:["yes","no"],step:["glide","jump"],gain:["mass","one"]};for(const k in ok)if(!ok[k].includes(cfg[k]))throw new Error(k);
const DEG=cfg.DEG,A=+(a_.A??32),K=3,H=A/2,S=+(a_.S??.1),stage=+(a_.stage??1);
const ux=[],uy=[];for(let a=0;a<A;a++){ux.push(Math.cos(2*Math.PI*a/A));uy.push(Math.sin(2*Math.PI*a/A))}
let lo=1e-7,hi=.5;for(let i=0;i<300;i++){const r=(lo+hi)/2;(DEG*Math.log1p(-r+r*r)>2*Math.log(r))?lo=r:hi=r}const r0=(lo+hi)/2,edge=DEG/A;
const tap=[];for(let a=0;a<A;a++){const X=K*ux[a],Y=K*uy[a],x0=Math.floor(X+1e-9),y0=Math.floor(Y+1e-9),fx=Math.max(0,X-x0),fy=Math.max(0,Y-y0);tap.push([[x0,y0,(1-fx)*(1-fy)],[x0+1,y0,fx*(1-fy)],[x0,y0+1,(1-fx)*fy],[x0+1,y0+1,fx*fy]].filter(q=>q[2]>1e-12))}
const body=(x,y,s,o={})=>({x,y,s,m:s*DEG,px:0,py:0,ax:0,ay:0,moves:false,free:false,out:1,...o});
function world(N,noise=0){const C=N*N,f0=edge*A*r0*r0/2/(r0*r0);// settled record: made = cleared
 let n=Array.from({length:A},()=>new Float64Array(C).fill(r0)),o=n.map(()=>new Float64Array(C)),L=n.map(()=>new Float64Array(C)),rec=new Float64Array(C).fill(f0);
 if(noise){let q=1;for(const p of n)for(let c=0;c<C;c++){q=(q*48271)%2147483647;p[c]*=1+noise*(2*q/2147483647-1)}}
 const ahead=(p,a,out,v)=>{out.fill(0);for(const[i,j,w]of tap[a])for(let y=0;y<N;y++){const Y=y+j,In=Y>=0&&Y<N;for(let x=0;x<N;x++){const X=x+i;out[x+N*y]+=w*(In&&X>=0&&X<N?p[X+N*Y]:v)}}};
 const foot=b=>{const r=new Map(),h=1,x0=Math.floor(b.x+1e-9),y0=Math.floor(b.y+1e-9),fx=Math.max(0,b.x-x0),fy=Math.max(0,b.y-y0);for(const[i,j,w]of[[0,0,(1-fx)*(1-fy)],[1,0,fx*(1-fy)],[0,1,(1-fx)*fy],[1,1,fx*fy]])if(w>1e-12)for(let q=-h;q<=h;q++)for(let p=-h;p<=h;p++){const X=x0+i+p,Y=y0+j+q;if(X>=0&&Y>=0&&X<N&&Y<N)r.set(X+N*Y,(r.get(X+N*Y)??0)+w)}return[...r]};
 const GR=+(a_.grow??0);return{get n(){return n},tick(B){if(GR){const h=(N-1)/2;for(let a=0;a<A;a++){const p=n[a],q=o[a];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=h+(x-h)/(1+GR),Y=h+(y-h)/(1+GR),i=Math.min(N-2,Math.floor(X)),j=Math.min(N-2,Math.floor(Y)),f=X-i,g=Y-j;q[x+N*y]=((p[i+N*j]*(1-f)+p[i+1+N*j]*f)*(1-g)+(p[i+N*(j+1)]*(1-f)+p[i+1+N*(j+1)]*f)*g)/(1+GR)**2}}[n,o]=[o,n]}const F=B.map(()=>[0,0]);
  for(let a=0;a<A;a++){ahead(n[(a+H)%A],a,L[a],r0);for(let c=0;c<C;c++)L[a][c]*=n[a][c]}
  B.forEach((b,k)=>{const g=(cfg.gain=="mass"?b.m*(b.out):1)*edge/2/9;for(const[c,w]of foot(b))for(let a=0;a<A;a++){const q=w*g*L[a][c];F[k][0]+=q*ux[a];F[k][1]+=q*uy[a]}});
  for(let a=0;a<A;a++){const p=n[a],l=L[a];for(let c=0;c<C;c++)p[c]-=l[c]}
  if(cfg.move=="turn"){for(let c=0;c<C;c++){let fo=0,t=0;for(let a=0;a<A;a++){fo+=L[a][c];t+=n[a][c]}rec[c]+=fo*edge/2;const k=2*rec[c]/(1+2*rec[c]),ev=k*t/A;for(let a=0;a<A;a++)n[a][c]=n[a][c]*(1-k)+ev}}
  for(let a=0;a<A;a++)ahead(n[a],(a+H)%A,o[a],r0-r0*r0);[n,o]=[o,n];
  const stay=new Map();if(cfg.dark=="yes")for(const b of B)for(const[c,w]of foot(b))stay.set(c,Math.min(1,(stay.get(c)??0)+w));
  for(let c=0;c<C;c++){let s=0;for(let a=0;a<A;a++)s+=n[a][c];const P=Math.exp(DEG*Math.log1p(-Math.min(.999999,s/A)))*(1-(stay.get(c)??0));rec[c]*=1-P;for(let a=0;a<A;a++)n[a][c]+=P*(1-0*n[a][c])}
  for(let k=0;k<B.length;k++){const b=B[k];if(b.free){b.px+=F[k][0];b.py+=F[k][1]}
   if(b.moves){const g=1/Math.hypot(b.m,b.px,b.py),vx=b.px*g,vy=b.py*g;if(cfg.step=="glide"){b.x+=K*vx;b.y+=K*vy;b.out=1-Math.hypot(vx,vy)}else{b.ax+=vx;b.ay+=vy;let best=0,d=-1;for(let a=0;a<A;a++){const q=b.ax*ux[a]+b.ay*uy[a];if(q>best){best=q;d=a}}b.out=1;if(best>=1-1e-9){b.x+=K*ux[d];b.y+=K*uy[d];b.ax-=ux[d];b.ay-=uy[d];b.out=0}}}
   const e=b.s*b.out;if(e>0)for(const[c,w]of foot(b))for(let a=0;a<A;a++){if(cfg.emit=="own")n[a][c]+=w*e*(1-n[a][c]);else{const x=c%N,y=(c-x)/N;for(const[i,j,u]of tap[a]){const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<N&&Y<N){const z=X+N*Y;n[a][z]+=w*u*e*(1-n[a][z])}}}}}
  return F}}}

const N=+(a_.N??61),mid=(N-1)/2,f3=x=>+x.toPrecision(5),job=a_.job;
if(job=="mass"){// pull on a light body against the source's strength, over decades
 const s2=+(a_.s2??.001),out=[];for(const s1 of (a_.list??"1e-5,1e-4,1e-3,1e-2,1e-1").split(",").map(Number)){const run=B=>{const w=world(N);let F;for(let t=0;t<+(a_.T??80);t++)F=w.tick(B);return F.map(f=>f[0])};const x=mid-6,y=mid+6,h=run([body(x,mid,s1),body(y,mid,s2)])[1],q=run([body(y,mid,s2)])[0];out.push(`${s1}: ${f3(-(h-q)*4/(s1*s2*DEG))}`)}
 console.log(`MASS grow ${a_.grow??0} ways ${DEG} rho ${r0.toPrecision(3)} (pull over both masses, x R) by source's share  ${out.join("  ")}`)}
if(job=="accel"){// the same pull on a body held, going steadily, and speeding up across the line at g: what the source adds, at the same place and speed
 const S1=+(a_.S??.02),s2=S1/10,TT=100,out=[];for(const g of [0,1e-4,3e-4,1e-3,3e-3]){for(const mode of g?["steady","speeding"]:["held"]){const vend=g*TT,run=(src)=>{const w=world(N),b=body(mid+12,mid,s2),B=src?[body(mid,mid,S1),b]:[b];const path=t=>mode=="speeding"?g*t*t/2-g*TT*TT/2:vend*(t-TT);let F;for(let t=0;t<=TT;t++){const v=mode=="held"?0:mode=="speeding"?g*t:vend;b.y=mid+3*(mode=="held"?0:path(t));b.out=1-v;if(b.y<2)b.y=2;F=w.tick(B)}return F.at(-1)[0]};out.push(`${mode}${g?" g "+g:""}: ${f3(-(run(true)-run(false))*4/(S1*s2*DEG))}`)}}
 console.log(`ACCEL grow ${a_.grow??0} ways ${DEG}: pull along the line, over both masses x R: ${out.join(" | ")}`)}

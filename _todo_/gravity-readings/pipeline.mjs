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
 return{get n(){return n},tick(B){const F=B.map(()=>[0,0]);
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
const R_={},fail=[],req=(name,pass,v)=>{R_[name]=v;if(!pass)fail.push(name)},N=61,mid=(N-1)/2,f3=x=>+x.toPrecision(3);
const pushes=(l,T,N=61,at)=>{const w=world(N),B=l.map(([x,s])=>body(x,(N-1)/2,s));let F,hist=[];for(let t=0;t<T;t++){F=w.tick(B);hist.push(F.map(f=>f[0]))}return hist};
{const w=world(31,.2);for(let t=0;t<400;t++)w.tick([]);let d=0;for(const p of w.n)for(let x=10;x<21;x++)d=Math.max(d,Math.abs(p[x+31*15]/r0-1));req("vacuum settles",d<1e-3,f3(d))}
{const h=pushes([[mid,S]],60);const m=S*DEG;req("stands still",Math.abs(h.at(-1)[0]/m)<1e-12,f3(h.at(-1)[0]/m))}
const T=60;const G={},TH=[0,.37,.71];for(const[s1,s2]of[[S/5,S/5],[S,S/20],[S,S/2]]){const g=[];for(const R of[2,3,4,5,6]){let P=0,Q=0;for(const th of TH){const cx=Math.cos(th),cy=Math.sin(th),at=(q,s)=>body(mid+q*R*K/2*cx,mid+q*R*K/2*cy,s),run=B=>{const w=world(N);let F;for(let t=0;t<T;t++)F=w.tick(B);return F.map(f=>f[0]*cx+f[1]*cy)};const h=run([at(-1,s1),at(1,s2)]),p=run([at(-1,s1)])[0],q=run([at(1,s2)])[0],k=R/(s1*s2*DEG*DEG)/TH.length;P+=(h[0]-p)*k;Q-=(h[1]-q)*k}g.push([P,Q])}G[s1+","+s2]=g}
const all=Object.values(G).flat(2);req("attracts",all.every(x=>x>0),f3(Math.min(...all)));
req("falls as 1/R",Object.values(G).every(g=>[0,1].every(i=>{const c=g.map(q=>q[i]);const sl=Math.log(Math.abs((c[3]+c[4])/(c[0]+c[1])))/Math.log(5.5/2.5);return Math.min(...c)>0&&Math.abs(sl)<.2})),Object.values(G).map(g=>g.map(q=>q.map(x=>f3(x*1e4)).join("/")).join(" ")));
req("equal and opposite",Object.values(G).flat().every(([p,q])=>Math.abs(p-q)<.1*Math.abs(p+q)/2),f3(Math.max(...Object.values(G).flat().map(([p,q])=>Math.abs(2*(p-q)/(p+q))))));
{const mean=Object.values(G).map(g=>g.flat().reduce((a,b)=>a+b)/10);req("goes as both masses",Math.max(...mean)<1.15*Math.min(...mean)&&Math.min(...mean)>0,mean.map(x=>f3(x*1e4)))}
const k4=Math.max(1e-12,G[S+","+S/20].slice(1,4).flat().reduce((a,b)=>a+b)/6),vc=Math.sqrt(k4*S*DEG);R_["circle speed"]=f3(vc);
{const x=mid-2.5*K,y=mid+2.5*K,h=pushes([[x,S],[y,S/20]],T),q=pushes([[y,S/20]],T),d=h.map((f,i)=>Math.abs(f[1]-q[i][0])),end=d.at(-1),t=d.findIndex(v=>v>.25*end);req("arrives at c",t>=4&&t<=8,t)}
{const out=[];let pass=true;for(const[s,v]of[[S/20,.05],[S/20,.3],[S,.05],[S,.3]]){const TT=Math.min(160,Math.round(10/v)),m=s*DEG,p=m*v/Math.sqrt(1-v*v),w=world(N),b=body(mid-v*TT*K/2,mid,s,{px:p,moves:true});let q=0,k=0;for(let t=0;t<TT;t++){const F=w.tick([b]);if(t>=TT/2){q+=F[0][0];k++}}const g=q/k/m/v,lap=2*Math.PI*4/Math.max(vc,1e-3);out.push(f3(g*lap));if(Math.abs(g*lap)>.05)pass=false}req("coasts (speed gained a lap)",pass,out)}
{const M=12,w=world(N),B=[];for(let i=0;i<M;i++){const q=2*Math.PI*(i+.5)/M;B.push(body(mid+12*Math.cos(q),mid+12*Math.sin(q),S/2))}let F;for(let t=0;t<60;t++)F=w.tick(B);const inn=B.map((b,i)=>-(F[i][0]*(b.x-mid)+F[i][1]*(b.y-mid))/12/b.m);req("a ring pulls itself in",inn.every(x=>x>0)&&Math.abs(F.reduce((q,f)=>q+f[0],0))<1e-9,f3(Math.min(...inn)))}
if(stage>=2&&G[S+","+S/20].flat().every(x=>x>0)){const ON=+(a_.N??91),mi=(ON-1)/2,hold=a_.free?{}:null,R=4,s2=S/20,w=world(ON);
 // the pull a moving light body feels, then the speed a circle needs
 const B=[body(mi,mi,S,a_.free?{moves:true}:{}),body(mi+R*K,mi,s2)];let F;for(let t=0;t<60;t++)F=w.tick(B);const w1=world(ON),b1=[body(mi+R*K,mi,s2)];let F1;for(let t=0;t<60;t++)F1=w1.tick(b1);const pull=-(F[1][0]-F1[0][0])/B[1].m,v=vc,b=B[1],OT=Math.round(6*2*Math.PI*R/v*1.6);b.py=b.m*v/Math.sqrt(1-v*v);b.moves=b.free=true;if(a_.free){B[0].free=true;B[0].px=0;B[0].py=-b.py}
 let ang=0,last=0,cur=[9e9,0],ln=0,laps=[];for(let t=0;t<OT&&ln<6;t++){w.tick(B);const dx=(b.x-B[0].x)/K,dy=(b.y-B[0].y)/K,r=Math.hypot(dx,dy),q=Math.atan2(dy,dx);let d=q-last;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;ang+=d;last=q;cur=[Math.min(cur[0],r),Math.max(cur[1],r)];if(r>ON/K/2)break;if(Math.floor(Math.abs(ang)/2/Math.PI)>ln){ln++;laps.push(cur.map(x=>x.toFixed(1)).join("-"));cur=[9e9,0]}}
 req("orbit closes",ln>=6&&[0,1].every(i=>{const q=laps.slice(1).map(l=>+l.split("-")[i]);return Math.abs(q.at(-1)/q[0]-1)<.07}),`v ${f3(v)}: ${laps.join(" ")||"no lap"}`)}
console.log(JSON.stringify({cfg:Object.values(cfg).join(" "),S,fail:fail.length,failed:fail,...R_}));

// straight movement, one kind of ray, DEG ways of equal length (all integer vectors of squared length L2). rules /1 /c /2 then: step decided, emit at s on own point's ways if it stood. Open box (vacuum flows in).
const [job,L2_,s_,v_,N_]=process.argv.slice(2),L2=+L2_,s=+s_,v=+v_,N=+N_;if(!["coast","pair"].includes(job)||!(N>0)||!(s>=0))throw new Error("args");
const half=[],m=Math.floor(Math.sqrt(L2));for(let x=-m;x<=m;x++)for(let y=-m;y<=m;y++)for(let z=-m;z<=m;z++)if(x*x+y*y+z*z==L2&&(x>0||(x==0&&(y>0||(y==0&&z>0)))))half.push([x,y,z]);
const H=half.length,DEG=2*H,off=[...half,...half.map(a=>a.map(q=>-q))],L=Math.sqrt(L2),C=N**3,id=(x,y,z)=>x+N*(y+N*z),op=a=>a<H?a+H:a-H;
let r0=.3;{let lo=1e-6,hi=.5;for(let i=0;i<200;i++){const r=(lo+hi)/2;((1-r+r*r)**DEG>r*r)?lo=r:hi=r}r0=(lo+hi)/2}
const n=off.map(()=>new Float32Array(C).fill(r0)),buf=new Float32Array(C),P=new Float64Array(C);
const shift=(p,[i,j,k])=>{buf.fill(r0-r0*r0);for(let z=Math.max(0,-k);z<Math.min(N,N-k);z++)for(let y=Math.max(0,-j);y<Math.min(N,N-j);y++){const x0=Math.max(0,-i),x1=Math.min(N,N-i);const a=x0+N*(y+N*z);buf.set(p.subarray(a,a+x1-x0),x0+i+N*(y+j+N*(z+k)))}p.set(buf)};
const inb=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<N&&y<N&&z<N;
const pass=(b,src)=>{ // returns what the folds of b's own point do
 const F=[0,0,0];if(b)for(let a=0;a<DEG;a++){const o=off[a],q=b.map((w,i)=>w+o[i]);const t=n[a][id(...b)]*(inb(...q)?n[op(a)][id(...q)]:r0);for(let i=0;i<3;i++)F[i]+=o[i]*t/2}
 for(let a=0;a<H;a++){const [i,j,k]=off[a],p=n[a],q=n[a+H];for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=id(x,y,z),X=x+i,Y=y+j,Z=z+k;if(inb(X,Y,Z)){const d=id(X,Y,Z),t=p[c]*q[d];p[c]-=t;q[d]-=t}else p[c]-=p[c]*r0;if(!inb(x-i,y-j,z-k))q[c]-=q[c]*r0}}
 for(let a=0;a<DEG;a++)shift(n[a],off[a]);
 P.fill(1);for(let a=0;a<DEG;a++){const p=n[a];for(let c=0;c<C;c++)P[c]*=1-p[c]}if(src)P[id(...src)]=0;for(let a=0;a<DEG;a++){const p=n[a];for(let c=0;c<C;c++)p[c]+=P[c]}return F};
const light=b=>{const c=id(...b);let g=0;for(let a=0;a<DEG;a++){const w=s*(1-n[a][c]);n[a][c]+=w;g+=w}return g};
const M=s*DEG,carry=process.argv[7]=='carry';

if(job=="coast"){ // the body stays at the centre; when it steps, the box steps with it
 const slide=(p,[i,j,k])=>{buf.fill(r0);for(let z=Math.max(0,-k);z<Math.min(N,N-k);z++)for(let y=Math.max(0,-j);y<Math.min(N,N-j);y++){const x0=Math.max(0,-i),x1=Math.min(N,N-i),a=x0+N*(y+N*z);buf.set(p.subarray(a,a+x1-x0),x0+i+N*(y+j+N*(z+k)))}p.set(buf)};
 const dir=off.find(d=>d.every(q=>q>=0)),h=N>>1,b=[h,h,h],c=id(...b),per=v?Math.round(1/v):1e9,w=id(...b.map((q,i)=>q+dir[i]));
 const settle=+process.argv[8],T=(v?Math.ceil(settle/per)*per:settle)+(v?2*per:20),A=T-(v?2*per:20);let S=0,k=0;const ph=[];
 for(let t=0;t<T;t++){const F=pass(b,b),f=(F[0]*dir[0]+F[1]*dir[1]+F[2]*dir[2])/L2;if(t>=A){S+=f;k++;if(t<A+per&&ph.length<12)ph.push(f.toExponential(1))}
  if(v&&t%per==per-1){if(carry)for(let a=0;a<DEG;a++){const y=n[a][c];n[a][c]=n[a][w];n[a][w]=y}for(let a=0;a<DEG;a++)slide(n[a],dir.map(q=>-q))}else light(b)}
 console.log(`${carry?'trades':'plain '} DEG ${DEG} box ${(N/L).toFixed(0)} v ${v} s ${s} settled ${A}: push over mass ${(S/k/M).toExponential(2)}${v?" over v "+(S/k/M/v).toExponential(2):""} | by tick after a step: ${ph.join(" ")}`)}
else{ // source s at the centre; a second body of share s2 at places on a shell; its point's folds with the source less those without
 const s2=+v_,R=+process.argv[7],T=+process.argv[8],h=N>>1,src=[h,h,h];const ps=[];for(let x=-N;x<=N;x++)for(let y=0;y<=N;y++)for(let z=0;z<=N;z++){const r=Math.hypot(x,y,z)/L;if(Math.abs(r-R)<.06&&Math.max(Math.abs(x),y,z)<h-m)ps.push([x,y,z])}
 const pick=ps.filter((_,i)=>i%Math.ceil(ps.length/24)==0);let got=0,lin=0;
 const go=(u,S1,S2)=>{for(const p of n)p.fill(r0);const at=u.map(q=>q+h);let F;const cs=[S1?id(...src):-1,S2!==null?id(...at):-1];for(let t=0;t<T;t++){F=pass(at,null);/* no creation where a body stands */cs.forEach((c,i)=>{if(c<0)return;const p=P[c];for(let a=0;a<DEG;a++)n[a][c]-=p});cs.forEach((c,i)=>{if(c<0)return;const q=i?S2:S1;for(let a=0;a<DEG;a++)n[a][c]+=q*(1-n[a][c])})}const r=Math.hypot(...u);return -(F[0]*u[0]+F[1]*u[1]+F[2]*u[2])/(r*L)};
 for(const u of pick){got+=go(u,s,s2)-go(u,0,s2)}
 const M1=s*DEG,M2=s2*DEG;console.log(`pair DEG ${DEG} R ${R} source ${s} body ${s2} (${pick.length} places, t${T}): force x R2 over both masses ${(got/pick.length*R*R/M1/M2).toExponential(2)}`)}

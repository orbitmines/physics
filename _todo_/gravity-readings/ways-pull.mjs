// straight movement, one kind of ray, DEG ways of equal length (all integer vectors of squared length L2). rules /1 /c /2 then: step decided, emit at s on own point's ways if it stood. Open box (vacuum flows in).
const [job,L2_,s_,v_,N_]=process.argv.slice(2),L2=+L2_,s=+s_,v=+v_,N=+N_;if(!["flux","coast"].includes(job)||!(N>0)||!(s>=0))throw new Error("args");
const half=[],m=Math.floor(Math.sqrt(L2));for(let x=-m;x<=m;x++)for(let y=-m;y<=m;y++)for(let z=-m;z<=m;z++)if(x*x+y*y+z*z==L2&&(x>0||(x==0&&(y>0||(y==0&&z>0)))))half.push([x,y,z]);
const H=half.length,DEG=2*H,off=[...half,...half.map(a=>a.map(q=>-q))],L=Math.sqrt(L2),C=N**3,id=(x,y,z)=>x+N*(y+N*z),op=a=>a<H?a+H:a-H;
let r0=.3;{let lo=1e-6,hi=.5;for(let i=0;i<200;i++){const r=(lo+hi)/2;((1-r+r*r)**DEG>r*r)?lo=r:hi=r}r0=(lo+hi)/2}
const n=off.map(()=>new Float32Array(C).fill(r0)),buf=new Float32Array(C),P=new Float64Array(C);
const shift=(p,[i,j,k])=>{buf.fill(r0-r0*r0);for(let z=Math.max(0,-k);z<Math.min(N,N-k);z++)for(let y=Math.max(0,-j);y<Math.min(N,N-j);y++){const x0=Math.max(0,-i),x1=Math.min(N,N-i);const a=x0+N*(y+N*z);buf.set(p.subarray(a,a+x1-x0),x0+i+N*(y+j+N*(z+k)))}p.set(buf)};
const inb=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<N&&y<N&&z<N;
const pass=(b,src)=>{ // returns what the folds of b's own point do
 const F=[0,0,0];if(b)for(let a=0;a<DEG;a++){const o=off[a],q=b.map((w,i)=>w+o[i]);const t=n[a][id(...b)]*(inb(...q)?n[op(a)][id(...q)]:r0);for(let i=0;i<3;i++)F[i]+=o[i]*t/2}
 const G_=off.map(()=>[]);for(let a=0;a<H;a++){const [i,j,k]=off[a],p=n[a],q=n[a+H];for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=id(x,y,z),X=x+i,Y=y+j,Z=z+k;if(inb(X,Y,Z)){const d=id(X,Y,Z),t=p[c]*q[d];p[c]-=t;q[d]-=t}else{const g=2*r0-p[c],t=p[c]*g;p[c]-=t;G_[a+H].push(c,g-t)}if(!inb(x-i,y-j,z-k)){const g=2*r0-q[c],t=q[c]*g;q[c]-=t;G_[a].push(c,g-t)}}}
 for(let a=0;a<DEG;a++){shift(n[a],off[a]);const l=G_[a],p=n[a];for(let w=0;w<l.length;w+=2)p[l[w]]=l[w+1]}
 P.fill(1);for(let a=0;a<DEG;a++){const p=n[a];for(let c=0;c<C;c++)P[c]*=1-p[c]}if(src)P[id(...src)]=0;for(let a=0;a<DEG;a++){const p=n[a];for(let c=0;c<C;c++)p[c]+=P[c]}return F};
const light=b=>{const c=id(...b);let g=0;for(let a=0;a<DEG;a++){const w=s*(1-n[a][c]);n[a][c]+=w;g+=w}return g};
const M=s*DEG;
if(job=="flux"){const h=N>>1,b=[h,h,h];const Rs=[1,2,3,4,5,6,8,10,12,14,16].filter(R=>R*L<h-2*L);let put=0;const T=+process.argv[7]||40;for(let t=1;t<=T;t++){pass(null,b);put=light(b);if([10,20,40,80,120,180,260].includes(t)){
 // what the difference between each way and its opposite carries out through a shell R c-bar away, over what the source puts in
 const G=Rs.map(R=>{let q=0,k=0;for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=[x-h,y-h,z-h],r=Math.hypot(...u)/L;if(r<R-.5||r>=R+.5)continue;k++;for(let a=0;a<DEG;a++){const o=off[a],X=x+o[0],Y=y+o[1],Z=z+o[2];if(inb(X,Y,Z))q-=(o[0]*u[0]+o[1]*u[1]+o[2]*u[2])/(r*L2)*(n[op(a)][id(X,Y,Z)]-r0)/2}}return (q/k/DEG/(s*DEG)*R*R*L*L*L).toExponential(2)});const J=Rs.map(R=>{let q=0;for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=[x-h,y-h,z-h],r=Math.hypot(...u)/L;if(r<R-.5||r>=R+.5)continue;const c=id(x,y,z);for(let a=0;a<H;a++)q+=(n[a][c]-n[a+H][c])*(off[a][0]*u[0]+off[a][1]*u[1]+off[a][2]*u[2])/(r*L2)}return (q/put).toFixed(3)});
 console.log(`DEG ${DEG} rho ${r0.toFixed(3)} t${t} flux out / put in at R ${Rs.join(" ")}: ${J.join(" ")} | pull x R2 over both masses ${G.join(" ")}`)}}}
else{const per=Math.round(1/v),dir=off.find(d=>d.every(q=>q>=0)),hops=Math.floor((N-4*m)/Math.max(...dir.map(Math.abs)));let b=dir.map(d=>d>0?2*m:d<0?N-1-2*m:N>>1);if(dir.some(d=>d<0))throw new Error("dir");const T=per*hops,A=T-2*per;let S=0,k=0,st=false;for(let t=0;t<T;t++){const F=pass(b,b);if(t>=A){S+=(F[0]*dir[0]+F[1]*dir[1]+F[2]*dir[2])/L2;k++}st=(t%per)==per-1;if(st)b=b.map((q,i)=>q+dir[i]);else light(b)}
 console.log(`DEG ${DEG} rho ${r0.toFixed(3)} v ${v} s ${s} mass ${M.toFixed(1)} (${T} ticks): folds of its own point push ${(S/k).toExponential(2)}; over mass and v ${(S/k/M/v).toExponential(2)}`)}

// three dimensions, 96 headings spread evenly on the sphere (antipodal), 2 cells a c-bar, averaged step
const a_=Object.fromEntries(process.argv.slice(2).map(q=>q.split("=")));const DEG=+(a_.DEG??1e6),S=+(a_.S??.01),N=+(a_.N??41),A=+(a_.A??128),K=2,H=A/2,C=N**3,T=+(a_.T??36),mid=(N-1)/2,u=[];
for(let i=0;i<H;i++){const z=(i+.5)/H,r=Math.sqrt(1-z*z),p=i*Math.PI*(3-Math.sqrt(5));u.push([r*Math.cos(p),r*Math.sin(p),z])}for(let i=0;i<H;i++)u.push(u[i].map(x=>-x));
let lo=1e-9,hi=.5;for(let i=0;i<300;i++){const r=(lo+hi)/2;(DEG*Math.log1p(-r+r*r)>2*Math.log(r))?lo=r:hi=r}const r0=(lo+hi)/2,edge=DEG/A,id=(x,y,z)=>x+N*(y+N*z);
const corners=(x,y,z)=>{const o=[],X=Math.floor(x+1e-9),Y=Math.floor(y+1e-9),Z=Math.floor(z+1e-9),f=Math.max(0,x-X),g=Math.max(0,y-Y),h=Math.max(0,z-Z);for(let k=0;k<8;k++){const w=((k&1)?f:1-f)*((k&2)?g:1-g)*((k&4)?h:1-h);if(w>1e-12)o.push([X+(k&1),Y+((k>>1)&1),Z+(k>>2),w])}return o};
const tap=u.map(q=>corners(...q.map(x=>K*x)));
const world=()=>{let n=u.map(()=>new Float64Array(C).fill(r0)),o=u.map(()=>new Float64Array(C));const L=u.map(()=>new Float64Array(C));
const ahead=(p,a,out,v)=>{out.fill(0);for(const[i,j,k,w]of tap[a]){for(let z=0;z<N;z++)for(let y=0;y<N;y++){const In=z+k>=0&&z+k<N&&y+j>=0&&y+j<N,b=id(0,y,z),d=id(i,y+j,z+k);for(let x=0;x<N;x++)out[b+x]+=w*(In&&x+i>=0&&x+i<N?p[d+x]:v)}}};
const foot=b=>{const m=new Map();for(const[X,Y,Z,w]of corners(b.x-.5,b.y-.5,b.z-.5))for(let k=0;k<8;k++){const c=id(X+(k&1),Y+((k>>1)&1),Z+(k>>2));m.set(c,(m.get(c)??0)+w)}return[...m]};
return B=>{const F=B.map(()=>[0,0,0]);for(let a=0;a<A;a++){ahead(n[(a+H)%A],a,L[a],r0);for(let c=0;c<C;c++)L[a][c]*=n[a][c]}
B.forEach((b,k)=>{for(const[c,w]of foot(b))for(let a=0;a<A;a++){const q=w*edge*L[a][c]/16;for(let d=0;d<3;d++)F[k][d]+=q*u[a][d]}});
for(let a=0;a<A;a++){for(let c=0;c<C;c++)n[a][c]-=L[a][c];ahead(n[a],(a+H)%A,o[a],r0-r0*r0)}[n,o]=[o,n];const st=new Map();for(const b of B)for(const[c,w]of foot(b))st.set(c,Math.min(1,(st.get(c)??0)+w));
const sum=new Float64Array(C);for(let a=0;a<A;a++)for(let c=0;c<C;c++)sum[c]+=n[a][c];for(let c=0;c<C;c++)sum[c]=Math.exp(DEG*Math.log1p(-Math.min(.999999,sum[c]/A)))*(1-(st.get(c)??0));for(let a=0;a<A;a++)for(let c=0;c<C;c++)n[a][c]+=sum[c];
for(const b of B){const v=b.v??0;b.x+=K*v;const e=b.s*(1-Math.abs(v));for(const[c,w]of foot(b))for(let a=0;a<A;a++)n[a][c]+=w*e*(1-n[a][c])}return F}};
const run=(B,T)=>{const w=world();let F;for(let t=0;t<T;t++)F=w(B);return F},e3=x=>+x.toPrecision(3);
if(a_.job=="pull"){const out=[];for(const R of (a_.R??'2,3,4,5,6').split(',').map(Number)){let P=0,Q=0;const dirs=[[.48,.6,.64],[-.3,.8,.52]];for(const d0 of dirs){const l=Math.hypot(...d0),d=d0.map(x=>x/l),at=(q,s)=>({x:mid+q*R*d[0],y:mid+q*R*d[1],z:mid+q*R*d[2],s}),dot=f=>f[0]*d[0]+f[1]*d[1]+f[2]*d[2],k=R*R/(S*S/5*DEG*DEG)/dirs.length;const h=run([at(-1,S),at(1,S/5)],T);P+=k*(dot(h[0])-dot(run([at(-1,S)],T)[0]));Q-=k*(dot(h[1])-dot(run([at(1,S/5)],T)[0]))}out.push(`R${R} ${e3(P*DEG)}/${e3(Q*DEG)}`)}console.log(`3D ways ${DEG} S ${S} A ${A}: pull x R^2 / both masses x ways: ${out.join("  ")}`)}
if(a_.job=="coast"){const v=+a_.v,TT=Math.min(60,Math.round(8/v)),b={x:mid-v*TT*K/2,y:mid,z:mid,s:S,v},w=world();let q=0,k=0;for(let t=0;t<TT;t++){const F=w([b]);if(t>=TT/2){q+=F[0][0];k++}}console.log(`3D coast ways ${DEG} S ${S} v ${v}: push/mass/v a tick ${e3(q/k/(S*DEG)/v)}`)}

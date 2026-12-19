// how the pull answers the source's strength, for readings where Creation asks the whole point, or each axis of it, whether it is neutral
const a_=Object.fromEntries(process.argv.slice(2).map(q=>q.split("=")));const o_={create:a_.create??"axis",move:a_.move??"straight",emit:a_.emit??"own",dark:a_.dark??"yes",start:a_.start??"settled"},DEG=+(a_.DEG??96),A=+(a_.A??24),K=3,H=A/2,N=+(a_.N??49),C=N*N,mid=(N-1)/2,T=+(a_.T??100),edge=DEG/A;
const ux=[],uy=[];for(let a=0;a<A;a++){ux.push(Math.cos(2*Math.PI*a/A));uy.push(Math.sin(2*Math.PI*a/A))}
let lo=1e-7,hi=.5;for(let i=0;i<300;i++){const r=(lo+hi)/2;(DEG*Math.log1p(-r+r*r)>2*Math.log(r))?lo=r:hi=r}const r0=o_.create=="axis"||o_.start=="step"?1:(lo+hi)/2;
const tap=ux.map((_,a)=>{const X=K*ux[a],Y=K*uy[a],x0=Math.floor(X+1e-9),y0=Math.floor(Y+1e-9),f=Math.max(0,X-x0),g=Math.max(0,Y-y0);return[[x0,y0,(1-f)*(1-g)],[x0+1,y0,f*(1-g)],[x0,y0+1,(1-f)*g],[x0+1,y0+1,f*g]].filter(q=>q[2]>1e-12)});
const ahead=(p,a,out,v)=>{out.fill(0);for(const[i,j,w]of tap[a])for(let y=0;y<N;y++){const Y=y+j,I=Y>=0&&Y<N;for(let x=0;x<N;x++){const X=x+i;out[x+N*y]+=w*(I&&X>=0&&X<N?p[X+N*Y]:v)}}};
const disk=(x,y,r)=>{const o=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+1)o.push(x+i+N*(y+j));return o};
function run(B){let n=ux.map(()=>new Float64Array(C).fill(r0)),o=n.map(()=>new Float64Array(C));const L=n.map(()=>new Float64Array(C)),rec=new Float64Array(C);const body=new Uint8Array(C);if(o_.dark=="yes")for(const b of B)for(const c of b.at)body[c]=1;const hist=[];
for(let t=0;t<T;t++){for(let a=0;a<A;a++){ahead(n[(a+H)%A],a,L[a],r0);for(let c=0;c<C;c++)L[a][c]*=n[a][c]}
const b=B.at(-1);let folds=0,arr=0,tot=0;for(const c of b.at)for(let a=0;a<A;a++){folds+=L[a][c]*ux[a];tot+=L[a][c];arr-=n[a][c]*ux[a]}let gr=0;if(o_.move=="turn")for(const c of b.at)gr+=(rec[c+3]-rec[c-3]);hist.push([folds/b.at.length*edge/2,folds/Math.max(tot,1e-300),arr/b.at.length*edge,gr/b.at.length]);
for(let a=0;a<A;a++)for(let c=0;c<C;c++)n[a][c]-=L[a][c];
if(o_.move=="turn")for(let c=0;c<C;c++){let f=0,s=0;for(let a=0;a<A;a++){f+=L[a][c];s+=n[a][c]}rec[c]+=f*edge/2;const k=2*rec[c]/(1+2*rec[c]);for(let a=0;a<A;a++)n[a][c]=n[a][c]*(1-k)+k*s/A}
for(let a=0;a<A;a++)ahead(n[a],(a+H)%A,o[a],r0-r0*r0);[n,o]=[o,n];
for(let c=0;c<C;c++){if(o_.create=="point"){let s=0;for(let a=0;a<A;a++)s+=n[a][c];const P=s/A>=1?0:Math.exp(DEG*Math.log1p(-s/A));rec[c]*=1-P;if(!body[c])for(let a=0;a<A;a++)n[a][c]+=P}else{let m=0;for(let a=0;a<H;a++){const P=(1-n[a][c])*(1-n[a+H][c]);m+=P/H;if(!body[c]){n[a][c]+=P;n[a+H][c]+=P}}rec[c]*=1-m}}
for(const q of B)for(const c of q.at)for(let a=0;a<A;a++){if(o_.emit=="own")n[a][c]+=q.s*(1-n[a][c]);else{const x=c%N,y=(c-x)/N;for(const[i,j,w]of tap[a]){const z=x+i+N*(y+j);n[a][z]+=w*q.s*(1-n[a][z])}}}}
return hist}
const xs=mid-6,xt=mid+6,names=["folds","folds of all its own","arrivals","record"],s2=+(a_.s2??.02),test={at:disk(xt,mid,1),s:s2};const base=run([test]);const S=[1e-4,1e-3,1e-2,1e-1,.5,.9],res=S.map(s=>run([{at:disk(xs,mid,1),s},test]));const sz=[1,2,3].map(r=>run([{at:disk(xs,mid,r),s:.1},test]));
const val=(h,q)=>{const m=w=>h.slice(...w).reduce((z,v,i)=>z+v[q],0)/(w[1]-w[0]);const bm=w=>base.slice(...w).reduce((z,v)=>z+v[q],0)/(w[1]-w[0]);const l=[T-10,T];return -(m(l)-bm(l))};
const f=x=>(x>=0?"+":"")+x.toExponential(1);const rows=names.map((nm,q)=>{const v=res.map(h=>val(h,q));const sl=v.slice(1).map((x,i)=>x*v[i]>0?(Math.log(x/v[i])/Math.log(S[i+1]/S[i])).toFixed(2):"--");const z=sz.map(h=>val(h,q));return{nm,v:v.map(f),slopes:sl,size:z.map(f)}}).filter(r=>Math.abs(+r.v[3])>1e-13);
const last=res[3];console.log(JSON.stringify({cfg:Object.values(o_).join(" "),DEG,r0:+r0.toPrecision(3),still:f(Math.abs(val(last,0))?Math.abs((last.at(-1)[0]-last.at(-21)[0])/(last.at(-1)[0]||1)):0),rows}))

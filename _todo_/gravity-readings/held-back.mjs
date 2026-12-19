// kept heading; a body = a point the vacuum makes nothing on, share q. job pair: two bodies R c-bar apart, what each one's point does (fold+grow+back), toward the other. job coast: longer settling, box 60.
const [job,lights,A_,B_,C_]=process.argv.slice(2);if(!["pair","coast"].includes(job)||!["all","held"].includes(lights))throw new Error("args");
const N=job=="pair"?52:60,C=N**3,W=8,off=[];for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])off.push([x,y,z]);const mod=x=>((x%N)+N)%N,id=(x,y,z)=>mod(x)+N*(mod(y)+N*mod(z)),h=N/2;
const to=off.map(([i,j,k])=>{const t=new Int32Array(C);for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++)t[id(x,y,z)]=id(x+i,y+j,z+k);return t});
const F=()=>new Float64Array(C);const r0=.35396369,d1=v=>(v[0]+v[1]+v[2])/3;let rr=.35396,f0=3.499;for(let j=0;j<3000;j++){const m=rr*rr;f0+=4*m;rr-=m;const p=(1-rr)**8;rr+=p*(lights=="held"?f0/4:1);f0*=1-p}
const run=(bodies,v,E,A)=>{let n=off.map(()=>F().fill(rr)),o=off.map(()=>F());const f=off.map(()=>F().fill(f0/8)),tk=off.map(()=>F()),T=F();let b=bodies.map(q=>({...q})),adv=0,k=0;const S=b.map(()=>0);
 for(let t=1;t<=E;t++){for(let a=0;a<W;a++){const p=n[a],r=n[7-a],u=to[a],g=tk[a];for(let i=0;i<C;i++)g[i]=p[i]*r[u[i]]}
  const sum=b.map(y=>{const c=id(y.x,y.x,y.x),e=[0,0,0];for(let a=0;a<W;a++){const m=tk[a][c]*(1+1-n[7-a][c])/2;for(let i=0;i<3;i++)e[i]+=off[a][i]*m}return d1(e)});
  T.fill(0);for(let a=0;a<W;a++){const p=n[a],y=tk[a],g=f[a];for(let i=0;i<C;i++){p[i]-=y[i];g[i]+=y[i]/2;T[i]+=g[i]}o[a].fill(0)}
  for(let i=0;i<C;i++){const K=2*T[i],d=1/(1+K),G=K*d/W;for(let a=0;a<W;a++)o[a][to[a][i]]+=n[a][i]*d;for(let e=0;e<W;e++){const u=to[e][i];for(let a=0;a<W;a++)o[a][u]+=G*n[a][i]}}[n,o]=[o,n];
  adv+=v;if(v&&adv>=1-1e-9){adv-=1;for(const y of b){const c=id(y.x,y.x,y.x);y.x++;const w=id(y.x,y.x,y.x);for(let a=0;a<W;a++){let z=n[a][c];n[a][c]=n[a][w];n[a][w]=z;z=f[a][c];f[a][c]=f[a][w];f[a][w]=z}}}
  const at=new Map(b.map((y,i)=>[id(y.x,y.x,y.x),i]));for(let i=0;i<C;i++){let p=1,s=0;for(let a=0;a<W;a++){p*=1-n[a][i];s+=f[a][i]}const w=at.get(i);if(w!==undefined){p*=1-b[w].q;const bk=[0,0,0];for(let a=0;a<W;a++)for(let j=0;j<3;j++)bk[j]-=off[a][j]*f[a][i]*p;sum[w]+=d1(bk)}const l=lights=="held"?p*s/4:p;for(let a=0;a<W;a++){n[a][i]+=l;f[a][i]*=1-p}}
  if(t>A){k++;sum.forEach((q,i)=>S[i]+=q)}}return S.map(q=>q/k)};
const s=v=>(v>=0?"+":"")+v.toExponential(2);
if(job=="pair"){const q1=+A_,q2=+B_;console.log(`pair, creation lights ${lights}, masses ${q1} ${q2}: fall x R2 over the other's mass (first, second), then mass x fall both`);for(const R of[4,6,8]){const [a,b]=run([{x:h-R/2,q:q1},{x:h+R/2,q:q2}],0,100,96);console.log(`   R${R}  ${s(a*R*R/q2)} ${s(-b*R*R/q1)}   force ${s(a*q1*R*R)} ${s(-b*q2*R*R)}`)}}
else{const v=+A_,q=+B_,per=Math.round(1/v),A=Math.ceil(+C_/per)*per,r=run([{x:3,q}],v,A+Math.ceil(60/per)*per,A)[0];console.log(`coast, creation lights ${lights}, mass ${q}, v ${v}, settled ${A} ticks: push a tick over mass ${s(r/q)}`)}

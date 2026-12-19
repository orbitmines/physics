// Two bodies in G's own discrete world, on one line of it (gap k steps along (1,1,1)), held: what each one's OWN point does, and the source's line current.
// args: turn = rules | straight ; p = the source's chance a way is lit, s = the other's ; k gap ; N ; far = fresh (the layer furthest off is kept as settled vacuum, so what is sent can leave)
import * as P from "../../../languages/physics.ts/index.ts";
const {G,BCC8,Source,World,Edge,Vector,Ray}=P as any;
const a:any=Object.fromEntries(Deno.args.map(q=>q.split("=")));const N=+(a.N??16),T=+(a.T??400),warm=+(a.warm??60),p=+(a.p??1),s=+(a.s??.2),k=+(a.k??3),seed=+(a.seed??1),turn=a.turn??"rules";
if(turn=="straight")Object.defineProperty(Ray.prototype,"turns",{get(){return this.steps}});
const w=new World({theory:G,geometry:BCC8,N,seed,bound:1e6});w.expands=false;const g=w.geometry,off=g.offsets.map((o:any)=>o.components);
const mod=(x:number)=>((x%N)+N)%N,key=(v:number[])=>v.map(mod).join();const at=new Map<string,any>();
for(let x=0;x<N;x++)for(let y=0;y<N;y++)for(let z=0;z<N;z++)if((x-y)%2==0&&(y-z)%2==0)at.set(key([x,y,z]),w.place(new Vector({components:[x,y,z]})));
for(const v of at.values())for(let d=0;d<8;d++){const t=v.rays[d].terminal;if(t.across==null)new Edge({}).link(t,at.get(key(v.at.components.map((c:number,i:number)=>c+off[d][i]))).rays[g.opposite(d)].terminal)}
let z0=seed*7919+13;const rnd=()=>{z0=(z0*48271)%2147483647;return z0/2147483647};
class Body extends Source{q=0;lit:boolean[]=[];"choose emit?"(e:number){return this.lit[e]}"choose mass"(){return 8*(this.q||1e-9)}}
const h=N/2-2,A=[h,h,h],Bp=A.map(x=>x+k);const put=(c:number[],q:number)=>{const b:any=new Body({at:new Vector({components:c}),radius:0});b.q=q;b.moves=true;w.add(b);return b};
const src=put(A,p),prb=put(Bp,s),home=[at.get(key(A)),at.get(key(Bp))];const wr=(x:number)=>x-N*Math.round(x/N),r3=Math.sqrt(3);
const edge=[...at.values()].filter(v=>v.at.components.some((x:number)=>x==0));let rho0=.36;
const up=off.findIndex((o:number[])=>o.every(x=>x==1)),dn=g.opposite(up);
let want=[0,0],carried=[0,0],sq=[0,0],mom=[0,0],J=new Array(7).fill(0),rs=0,rn=0,cor=0,last=0,dens:number[]=[];
// the rules run one pass at a time; the body is put back on its point after the tick, so what is counted is what its point did this tick
for(let t=0;t<warm+T;t++){for(const b of [src,prb]){b.lit=Array.from({length:8},()=>rnd()<b.q);b.momentum=Vector.zero(3);b.advance=Vector.zero(3)}
  w.ticks++;for(const b of w.sources){b.stepped=false;b.moved_along=null;for(const c of b.cells)c.took=null}
  const before=[0,0];for(const r of w.theory.rules){const m0=[src,prb].map(b=>b.momentum.components.reduce((x:number,y:number)=>x+y,0));
    if(r.id=="/S.v"&&t>=warm)[src,prb].forEach((b,i)=>{const c=b.cells[0];if(c!=home[i])want[i]+=c.at.components.reduce((x:number,y:number,j:number)=>x+wr(y-home[i].at.components[j]),0)/r3/3/b.standing(0)});
    w.one_pass(r);if(r.id=="/S.v"&&t>=warm)[src,prb].forEach((b,i)=>mom[i]+=(b.momentum.components.reduce((x:number,y:number)=>x+y,0)-m0[i])/b.mass/3)}
  [src,prb].forEach((b,i)=>{const c=b.cells[0];if(c!=home[i]){const d=c.at.components.reduce((x:number,y:number,j:number)=>x+wr(y-home[i].at.components[j]),0)/3*(i?-1:1);if(t>=warm){carried[i]+=d;sq[i]+=d*d}c.source=null;b.cells=[home[i]];home[i].source=b}});
  for(const v of edge)for(const r of v.rays){const on=rnd()<rho0;r.initial.active=on;r.terminal.active=on}
  let n=0,q=0;for(const v of w.vertices)if(!v.at.components.some((x:number)=>x==0)){q++;for(const r of v.rays)if(r.active)n++}const R=n/q/8;if(t>20){dens.push(R);if(t<warm)rho0=R}
  if(t>=warm)for(let j=1;j<7;j++){const v=at.get(key(A.map(x=>x-j)));J[j]+=(v.rays[dn].active?1:0)-(v.rays[up].active?1:0)}}
const D0=dens.slice(-T),m=D0.reduce((x,y)=>x+y)/D0.length,va=D0.reduce((x,y)=>x+(y-m)**2,0),c1=D0.slice(1).reduce((x,y,i)=>x+(y-m)*(D0[i]-m),0)/va;
console.log(JSON.stringify({turn,p,s,k,N,T,seed,carried:carried.map(x=>x/T),sd:sq.map(x=>Math.sqrt(x/T)),mom:mom.map(x=>x/T),want:want.map(x=>x/T),J:J.slice(1).map(x=>x/T),rho:m,beat:c1,wob:Math.sqrt(va/D0.length)}));

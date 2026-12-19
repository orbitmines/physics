// G AS IT IS, DISCRETE. A body in a closed (wrapped) BCC8 world, every rule on, no formula: what each point does (Vertex.sinks), the space, the rays, shell by shell round it.
// args: p = chance a way is lit a tick (the body's mass / DEG), N, T, warm, seed. Only the sublattice the body stands on is laid (the other three never touch it).
import * as P from "../../../languages/physics.ts/index.ts";
const {G,BCC8,Source,World,Edge,Vector}=P as any;
const a:any=Object.fromEntries(Deno.args.map(q=>q.split("=")));const N=+(a.N??20),T=+(a.T??400),warm=+(a.warm??60),p=+(a.p??1),seed=+(a.seed??1);
const w=new World({theory:G,geometry:BCC8,N,seed,bound:1e6});w.expands=false;
const key=(v:number[])=>v.map(x=>((x%N)+N)%N).join();const at=new Map<string,any>();
for(let x=0;x<N;x++)for(let y=0;y<N;y++)for(let z=0;z<N;z++)if((x-y)%2==0&&(y-z)%2==0)at.set(key([x,y,z]),w.place(new Vector({components:[x,y,z]})));
for(const v of at.values())for(let d=0;d<8;d++){const t=v.rays[d].terminal;if(t.across==null){const o=w.geometry.offsets[d].components,q=at.get(key(v.at.components.map((c:number,i:number)=>c+o[i])));new Edge({}).link(t,q.rays[w.geometry.opposite(d)].terminal)}}
let z0=seed*7919+13;const rnd=()=>{z0=(z0*48271)%2147483647;return z0/2147483647};
class Body extends Source{ lit:boolean[]=[]; "choose emit?"(e:number){return this.lit[e]} "choose mass"(){return 8*p} }
const s=new Body({at:new Vector({components:[N/2,N/2,N/2]}),radius:0});w.add(s);
const B=Math.ceil(N/2*1)+1,Z=()=>new Array(B).fill(0),c=Z(),pull=Z(),sq=Z(),rho=Z(),out=Z(),den=Z(),fol=Z(),ali=Z();
const wr=(x:number)=>x-N*Math.round(x/N),r3=Math.sqrt(3);let g0=0,dens0=0;
for(let t=0;t<warm+T;t++){s.lit=Array.from({length:8},()=>rnd()<p);w.tick;if(t<warm)continue;
  const o=s.cells[0].at.components;for(const v of w.vertices){const q=v.at.components.map((x:number,i:number)=>wr(x-o[i])),R=Math.hypot(...q)/r3,b=Math.round(R);if(!b||b>=B)continue;const u=q.map((x:number)=>x/R/r3);c[b]++;
    if(v.folded_into!=null){const h=v.folded_into.at.components;let m=0;for(let i=0;i<3;i++)m-=wr(h[i]-v.at.components[i])*u[i]/r3;pull[b]+=m;sq[b]+=m*m}else ali[b]++;
    den[b]+=v.folded_into==null?v.density:0;let k=0,j=0,f=0;for(let d=0;d<8;d++){f+=v.folds[d];if(v.rays[d].active){k++;const e=w.geometry.offsets[d].components;for(let i=0;i<3;i++)j+=e[i]*u[i]/r3}}rho[b]+=k/8;out[b]+=j;fol[b]+=f}}
console.log(JSON.stringify({p,N,T,seed,n:c,pull,sq,rho,out,den,fol,ali,v:w.vertices.length}));

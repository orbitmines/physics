// G AS IT IS, DISCRETE, with HUB=1: "a point folded away's ways are its hub's" (Theory.ray all(), Space.ray steps(), World.commit) carried into the two places the code
// does not: Vertex.emits (a held point emits what its hub's source emits) and Vertex.fold (a meeting on a held point's edge offers the swallow between the two HUBS,
// each going with its highest coin). Patched at run time on the generated package, the .ray source untouched. HUB=0: G exactly as written.
// G AS IT IS, DISCRETE. A body in a closed (wrapped) BCC8 world, every rule on, no formula: what each point does (Vertex.sinks), the space, the rays, shell by shell round it.
// args: p = chance a way is lit a tick (the body's mass / DEG), N, T, warm, seed. Only the sublattice the body stands on is laid (the other three never touch it).
import * as P from "../../../languages/physics.ts/index.ts";
const {G,BCC8,Source,World,Edge,Vector}=P as any;
const a:any=Object.fromEntries(Deno.args.map(q=>q.split("=")));const N=+(a.N??20),T=+(a.T??400),warm=+(a.warm??60),p=+(a.p??1),seed=+(a.seed??1);
const HUB=+(a.HUB??0);const VP=(P as any).Vertex.prototype;
const hub=(v:any):any=>v.folded_into==null?v:hub(v.folded_into);
const srcOf=(v:any):any=>v.source!=null?v.source:(HUB&&v.folded_into!=null?srcOf(v.folded_into):null);
if(HUB){
  VP.emits=function(d:number){const s=srcOf(this);return s!=null&&s.emits(d)};
  VP.fold=function(b:any){const r=this.rays.find((r:any)=>r.terminal.across?.vertex==b);if(r)this.folds[r.exit]=this.folds[r.exit]+1;
    const me=hub(this),it=hub(b);if(me==it)return;const coin=r?r.terminal.edge.coin:0;
    if(me.offers.length==0)me._oc=[];if(it.offered.length==0)it._dc=[];me.offers.push(it);me._oc.push(coin);it.offered.push(me);it._dc.push(coin)};
  Object.defineProperty(VP,"choice",{get(){let best:any=null,bc=-1;this.offers.forEach((c:any,i:number)=>{if(this._oc[i]>bc){bc=this._oc[i];best=c}});this.offered.forEach((c:any,i:number)=>{if(this._dc[i]>bc){bc=this._dc[i];best=c}});return best},configurable:true});
  const H0=VP.hold;VP.hold=function(b:any){if(this.folded_into!=null||b.folded_into!=null||this==b)return;return H0.call(this,b)};
  const r=G.rules.find((r:any)=>r.id=="/S.1");r.where=(it:any)=>{const s=srcOf(it.vertex);return it.emits&&s!=null&&s.spare};
  r.body=(x:any)=>{const s=srcOf(x.vertex);const out=x.ray.steps;if(out!=null){out.activate;s.momentum=s.momentum.sub?s.momentum.sub(x.ray.along):s.momentum};};
}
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
let held=0;for(const v of w.vertices)if(v.folded_into!=null&&hub(v)==hub(s.cells[0]))held++;let fa=0;for(const v of w.vertices)if(v.folded_into!=null)fa++;
console.log(JSON.stringify({HUB,held,folded_all:fa,p,N,T,seed,n:c,pull,sq,rho,out,den,fol,ali,v:w.vertices.length}));

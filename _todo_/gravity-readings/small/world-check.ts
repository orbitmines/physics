// automaton4.c SEQ=1 AGAINST THIS: means over the ticks from warm on, and how often the body's point is swallowed (World.commit moves it to its hub).
// (from beat-world.ts) DOES G'S DISCRETE VACUUM KEEP ITS BEAT? An empty wrapped BCC8 world (one sublattice), no body, every rule as written: per tick, the share of ways lit,
// of points folded away, of points that created and of edges that met - against the Field's empty box, which beats 1, 0, 1, 0 (Field.ray notes).
import * as P from "../../../languages/physics.ts/index.ts";
const {G,BCC8,World,Edge,Vector}=P as any;
const a:any=Object.fromEntries(Deno.args.map(q=>q.split("=")));const N=+(a.N??12),T=+(a.T??30),seed=+(a.seed??1);
const w=new World({theory:G,geometry:BCC8,N,seed,bound:1e6});w.expands=false;
const key=(v:number[])=>v.map(x=>((x%N)+N)%N).join();const at=new Map<string,any>();
for(let x=0;x<N;x++)for(let y=0;y<N;y++)for(let z=0;z<N;z++)if((x-y)%2==0&&(y-z)%2==0)at.set(key([x,y,z]),w.place(new Vector({components:[x,y,z]})));
for(const v of at.values())for(let d=0;d<8;d++){const t=v.rays[d].terminal;if(t.across==null){const o=w.geometry.offsets[d].components,q=at.get(key(v.at.components.map((c:number,i:number)=>c+o[i])));new Edge({}).link(t,q.rays[w.geometry.opposite(d)].terminal)}}
const {Source}=P as any;const p=+(a.p??0);let z0=seed*7919+13;const rnd=()=>{z0=(z0*48271)%2147483647;return z0/2147483647};
class Body extends Source{ lit:boolean[]=[]; "choose emit?"(e:number){return this.lit[e]} "choose mass"(){return 8*p} }
const s=new Body({at:new Vector({components:[N/2,N/2,N/2]}),radius:0});if(+(a.body??1))w.add(s);
const VP=(P as any).Vertex.prototype,RP=(P as any).Ray.prototype;
if(+(a.straight??0))Object.defineProperty(RP,"turns",{get(){return this.steps},configurable:true});
if(+(a.kept??0))Object.defineProperty(RP,"turns",{get(){const v=this.vertex,e=this.exit;return v.world.draw([1,v.worth],[this.steps,(d:number)=>{const q=v.rays[d].terminal.across?.vertex;return q==null?null:q.rays[e]}])},configurable:true});
if(+(a.nofold??0)){const F0=VP.fold;VP.fold=function(b:any){const r=this.rays.find((r:any)=>r.terminal.across?.vertex==b);if(r)this.folds[r.exit]=this.folds[r.exit]+1}}
if(+(a.norecord??0)){Object.defineProperty(VP,"worth",{get(){return this.folds.map(()=>0)},configurable:true})}
const warm=+(a.warm??50);let L=0,Fo=0,Me=0,Cr=0,Ca=0,k=0,c0=0,a0=0,at0=s.cells[0];
for(let t=0;t<T;t++){s.lit=Array.from({length:8},()=>rnd()<p);w.tick;const moved=s.cells[0]!==at0;at0=s.cells[0];if(t<warm){c0=w.created;a0=w.annihilations;continue}
  k++;if(moved)Ca++;let lit=0,f=0;for(const v of w.vertices){if(v.folded_into!=null)f++;for(const r of v.rays)if(r.active)lit++}L+=lit/8/w.vertices.length;Fo+=f/w.vertices.length;Me+=(w.annihilations-a0)/4/w.vertices.length;Cr+=(w.created-c0)/w.vertices.length;c0=w.created;a0=w.annihilations}
console.log(JSON.stringify({world:true,N,T,p,body:+(a.body??1),seed,lit:+(L/k).toFixed(4),folded:+(Fo/k).toFixed(4),met:+(Me/k).toFixed(4),created:+(Cr/k).toFixed(4),carried:+(Ca/k).toFixed(4)}));

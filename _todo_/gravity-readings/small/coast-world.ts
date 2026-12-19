// One body in G's discrete world, thrown along a way at v c-bar, lighting every way alike (no recoil): steps taken a tick. steps=old gives the lengths in cells, as before the unit fix.
import * as P from "../../../languages/physics.ts/index.ts";
const {G,BCC8,Source,World,Edge,Vector}=P as any;const a:any=Object.fromEntries(Deno.args.map(q=>q.split("=")));const N=12,T=+(a.T??300),v=+(a.v??.5);
if(a.steps=="old")Object.defineProperty(P.Geometry.prototype,"cbar",{get(){return 1},set(_){}});
// drift: rules | cbar (the landing's shift in c-bar) | none
const D0=Object.getOwnPropertyDescriptor(P.Vertex.prototype,"drift")!.value;let leans=0;
(P.Vertex.prototype as any).drift=function(d:number){const r=D0.call(this,d);if(r.norm>0)leans++;return a.drift=="none"?Vector.zero(3):a.drift=="cbar"?new Vector({components:r.components.map((x:number)=>x/Math.sqrt(3))}):r};
const w=new World({theory:G,geometry:BCC8,N,seed:+(a.seed??1),bound:1e6});w.expands=false;const g=w.geometry,off=g.offsets.map((o:any)=>o.components),key=(x:number[])=>x.map(y=>((y%N)+N)%N).join(),at=new Map<string,any>();
for(let x=0;x<N;x++)for(let y=0;y<N;y++)for(let z=0;z<N;z++)if((x-y)%2==0&&(y-z)%2==0)at.set(key([x,y,z]),w.place(new Vector({components:[x,y,z]})));
for(const q of at.values())for(let d=0;d<8;d++){const t=q.rays[d].terminal;if(t.across==null)new Edge({}).link(t,at.get(key(q.at.components.map((c:number,i:number)=>c+off[d][i]))).rays[g.opposite(d)].terminal)}
class Body extends Source{"choose emit?"(_:number){return true}"choose mass"(){return 1e6}}
const b:any=new Body({at:new Vector({components:[6,6,6]}),radius:0});b.moves=true;w.add(b);const m=1e6*v/Math.sqrt(1-v*v)/Math.sqrt(3);b.momentum=new Vector({components:[m,m,m]});
const h0=b.momentum.unit;let n=0;for(let t=0;t<T;t++){w.tick;if(b.stepped)n++}console.log(JSON.stringify({v,steps:a.steps??"fixed",drift:a.drift??'rules',seed:+(a.seed??1),speed_in_cbar:n/T,landings_shifted:leans,heading_kept:b.momentum.unit.dot(h0),size_kept:b.momentum.norm/(m*Math.sqrt(3))}));

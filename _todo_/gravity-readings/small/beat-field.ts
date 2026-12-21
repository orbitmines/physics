// THE BODY'S STREAM IN A BEATING VACUUM. G's World, the turn keeping the ray's heading (kept=1) or as written (kept=0), one body lighting each way at chance p.
// After /4 (Arrival) the rays the beat made have met and gone dark, so what is lit is what is out of the beat: read per shell its count, its net outward heading,
// and the folded-away points' pull toward the body (as world.ts). HUB=1 adds the hub reading (hub-world.ts).
import * as P from "../../../languages/physics.ts/index.ts";
const {G,BCC8,World,Edge,Vector,Source}=P as any;
const a:any=Object.fromEntries(Deno.args.map(q=>q.split("=")));const N=+(a.N??16),T=+(a.T??200),warm=+(a.warm??40),seed=+(a.seed??1),p=+(a.p??1),kept=+(a.kept??1);
const RP=(P as any).Ray.prototype;
if(kept)Object.defineProperty(RP,"turns",{get(){const v=this.vertex,e=this.exit;return v.world.draw([1,v.worth],[this.steps,(d:number)=>{const q=v.rays[d].terminal.across?.vertex;return q==null?null:q.rays[e]}])},configurable:true});
const w=new World({theory:G,geometry:BCC8,N,seed,bound:1e6});w.expands=false;
const key=(v:number[])=>v.map(x=>((x%N)+N)%N).join();const at=new Map<string,any>();
for(let x=0;x<N;x++)for(let y=0;y<N;y++)for(let z=0;z<N;z++)if((x-y)%2==0&&(y-z)%2==0)at.set(key([x,y,z]),w.place(new Vector({components:[x,y,z]})));
for(const v of at.values())for(let d=0;d<8;d++){const t=v.rays[d].terminal;if(t.across==null){const o=w.geometry.offsets[d].components,q=at.get(key(v.at.components.map((c:number,i:number)=>c+o[i])));new Edge({}).link(t,q.rays[w.geometry.opposite(d)].terminal)}}
let z0=seed*7919+13;const rnd=()=>{z0=(z0*48271)%2147483647;return z0/2147483647};
class Body extends Source{ lit:boolean[]=[]; "choose emit?"(e:number){return this.lit[e]} "choose mass"(){return 8*p} }
const s=new Body({at:new Vector({components:[N/2,N/2,N/2]}),radius:0});w.add(s);
const B=Math.floor(N/2)+1,Z=()=>new Array(B).fill(0),c=Z(),cnt=Z(),out=Z(),pull=Z(),fold=Z();const wr=(x:number)=>x-N*Math.round(x/N),r3=Math.sqrt(3);
let measure=false;const op=w.one_pass.bind(w);
w.one_pass=function(rule:any){op(rule);if(!measure||rule.id!="/4")return;const o=s.cells[0].at.components;
  for(const v of w.vertices){const q=v.at.components.map((x:number,i:number)=>wr(x-o[i])),R=Math.hypot(...q)/r3,b=Math.round(R);if(!b||b>=B)continue;const u=q.map((x:number)=>x/R/r3);c[b]++;
    for(let d=0;d<8;d++)if(v.rays[d].active){cnt[b]++;const e=w.geometry.offsets[d].components;out[b]+=(e[0]*u[0]+e[1]*u[1]+e[2]*u[2])/r3}
    if(v.folded_into!=null){fold[b]++;const h=v.folded_into.at.components;let m=0;for(let i=0;i<3;i++)m-=wr(h[i]-v.at.components[i])*u[i]/r3;pull[b]+=m}}};
for(let t=0;t<warm+T;t++){s.lit=Array.from({length:8},()=>rnd()<p);measure=t>=warm;w.tick}
const f=(x:number[])=>x.map((y,b)=>c[b]?+(y/c[b]).toFixed(5):0).slice(1);
console.log(JSON.stringify({kept,p,N,T,lit:f(cnt),out:f(out),pull:f(pull),folded:f(fold),flux:out.map((y,b)=>c[b]?+(y/c[b]*4*Math.PI*b*b).toFixed(4):0).slice(1)}));

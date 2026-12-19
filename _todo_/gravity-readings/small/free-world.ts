// FREE bodies in G's discrete world: every tick, is what the folds carried a body by (commit) what /S.v adds to its momentum?
// args: turn = rules | straight ; p = the source's chance a way is lit, s = the other's ; k gap ; N ; far = fresh (the layer furthest off is kept as settled vacuum, so what is sent can leave)
import * as P from "../../../languages/physics.ts/index.ts";
const {G,BCC8,Source,World,Edge,Vector,Ray}=P as any;
const a:any=Object.fromEntries(Deno.args.map(q=>q.split("=")));const N=+(a.N??16),T=+(a.T??400),warm=+(a.warm??60),p=+(a.p??1),s=+(a.s??.2),k=+(a.k??3),seed=+(a.seed??1),turn=a.turn??"rules";
if(turn=="straight")Object.defineProperty(Ray.prototype,"turns",{get(){return this.steps}});
if(a.carry=='no')Object.defineProperty(P.Vertex.prototype,'took',{get(){return null},set(_){}});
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
let seen=0,hops=0,two=0,bad=0,steps=0,max=0;
const first:number[]=[-1,-1];
for(let t=0;t<T;t++){for(const b of [src,prb])b.lit=Array.from({length:8},()=>rnd()<b.q);w.ticks++;for(const b of w.sources){b.stepped=false;b.moved_along=null;for(const c of b.cells)c.took=null}
  const c0=[src,prb].map(b=>b.cells[0]),n=[0,0];
  for(const r of w.theory.rules){const was=[src,prb].map(b=>({c:b.cells[0],m:b.momentum.components,st:b.standing(0),ma:b.mass}));
    if(r.id!="/S.v"){w.one_pass(r);[src,prb].forEach((b,i)=>{if(b.cells[0]!=was[i].c)n[i]++});continue}
    const want=[src,prb].map((b,i)=>b.cells[0].at.components.map((y:number,j:number)=>wr(y-c0[i].at.components[j])/r3*was[i].ma/was[i].st));
    const raw=[src,prb].map((b,i)=>b.cells[0].at.components.some((y:number,j:number)=>Math.abs(y-c0[i].at.components[j])>2));
    w.one_pass(r);[src,prb].forEach((b,i)=>{if(b.stepped)steps++;max=Math.max(max,b.velocity(0).norm);if(raw[i])return;seen++;const g2=b.momentum.components.map((x:number,j:number)=>x-was[i].m[j]);if(Math.hypot(...g2.map((x:number,j:number)=>x-want[i][j]))>1e-9*(1+was[i].ma/was[i].st))bad++})}
  [src,prb].forEach((b,i)=>{if(first[i]<0&&b.velocity(0).norm>.5)first[i]=t});n.forEach(x=>{if(x)hops++;if(x>1)two++})}
console.log(JSON.stringify({p,s,T,seed,carried_ticks:hops,two_hops:two,compared:seen,mismatched:bad,steps,fastest:max,past_half_c_at_tick:first,carry:a.carry??'yes'}));

// G AS IT IS, CONTINUOUS, both levels, the written-in a_0 factor OFF (Medium.own = 0, its default). One body held: the rules' own pull round it.
import * as P from "../../../languages/physics.ts/index.ts";
const {G}=P as any;const [what,m_]=Deno.args;const m=+m_;
if(what=="field"){const K=3,N=61,A=32,f=G.field(N,A,K,1,8,2).filled((P as any).Aggregate.of(G).rho_inf).thrown(30,30,m/100,100,0,0,1);f.holes[0].moves=false;const M=24;for(let t=0;t<M;t++)f.tick;
  const o=[2,3,4,5,6,7,8].map(R=>{let g=0;for(let k=0;k<32;k++){const x=Math.round(30+R*K*Math.cos(k*Math.PI/16)),y=Math.round(30+R*K*Math.sin(k*Math.PI/16)),q=f.sinks_at(y*N+x).components,d=Math.hypot(x-30,y-30);g-=(q[0]*(x-30)+q[1]*(y-30))/d/32}return g});console.log(JSON.stringify({what,m,R:[2,3,4,5,6,7,8],g:o}))}
else{const K=3,N=+(Deno.args[2]??43),c0=(N-1)/2,A=8,f=G.medium(N,A,K,8,2).under_vacuum.thrown(c0,c0,m/100,100,0,0,1);f.holes[0].moves=false;for(let t=0;t<24;t++)f.tick;
  const Rs=[2,3,4,5,6];console.log(JSON.stringify({what,m,own:f.own,a0:f.a0_vacuum,R:Rs,g:Rs.map(R=>-f.pull_at(c0+R*K,c0,0,0,0)[0])}))}

// Medium as it is. "free": a light body let go at rest 4 c-bar from a held one of mass m: what its momentum gains a tick, against the pull on the same place held. "on": the same held body with the written-in factor switched on (own = 2).
import * as P from "../../../languages/physics.ts/index.ts";
const {G}=P as any;const [what,m_]=Deno.args;const m=+m_,K=3,N=31,c=15;
if(what=="free"){const f=G.medium(N,8,K,8,3).under_vacuum.thrown(c-6,c,m/100,100,0,0,1).thrown(c+6,c,1e-6,100,0,0,2);f.holes[0].moves=false;const a0=f.a0_vacuum;let was=0,rows=[];
  for(let t=0;t<24;t++){const x=f.holes[1].x;f.tick;const h=f.holes[1],p=h.px_now/h.mass,held=f.pull_at(x,c,2,0,0)[0];if(t%4==3)rows.push({t,x:h.x,v:p,gain:p-was,held,ratio:(p-was)/held,closing_asks:(1+Math.sqrt(1+4*a0/Math.abs(held)))/2});was=p}console.log(JSON.stringify({what,m,a0,rows}))}
else{const f=G.medium(N,8,K,8,2);f.own=2;const g=f.under_vacuum.thrown(c,c,m/100,100,0,0,1);g.holes[0].moves=false;for(let t=0;t<24;t++)g.tick;const Rs=[2,3,4];console.log(JSON.stringify({what,m,own:g.own,R:Rs,g:Rs.map(R=>-g.pull_at(c+R*K,c,0,0,0)[0])}))}

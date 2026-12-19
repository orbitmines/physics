import {run,at,V} from "./fold3.mjs";
V.hold=false;V.one=true;
const loc=(P,i)=>[-2,-1,0,1,2].map(d=>{const p=P[i+d];return p?p.r+":"+p.l:"-"}).join(" ");
console.log("ARRIVAL at a silent body: tick its surroundings first differ from a silent line (its own distance then, averaged over the pulse)");
for(const e of [{k:1},{k:2},{k:3},{k:5},{k:9},{k:25},{k:1000}]){const o=[];for(const gap of [8,16,32,64]){const T=gap*9+60,base=[],ph=e.k==1000?997:0;run({gap,T,side:T+20,each:(t,P)=>{base[t]=loc(P,at(P,'b'))}});let hit=0;run({gap,T,side:T+20,em:{a:e},ph,each:(t,P)=>{if(!hit&&loc(P,at(P,'b'))!=base[t])hit=t}});o.push(`gap ${gap}: ${hit||"never"}`)}console.log(JSON.stringify(e),o.join("  "))}
// what one wall does: lost points in front, behind
console.log("ONE flip: inner and outer points right of the body, dark/lit ticks");{const o=[];run({bodies:['a'],side:120,T:100,em:{a:{k:1000}},ph:997,each:(t,P)=>{if(![20,21,40,41,60,61,80,81,100].includes(t))return;const i=at(P,'a'),s=P.slice(i+1).map(p=>p.r&&p.l?"X":p.r?">":p.l?"<":"o").join("");o.push(`${t}: ${s.slice(0,26)}`)}});console.log(o.join("\n"))}

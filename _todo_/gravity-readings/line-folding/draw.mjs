import {run,at} from "./fold3.mjs";
const s=p=>(p.b?"#":"")+(p.r||p.l?"<".repeat(p.l)+">".repeat(p.r):p.b?"":"o");
for(const [name,em,ph] of [["silent",{},0],["one pair, lit tick",{a:{k:1000}},997],["one pair, dark tick",{a:{k:1000}},996]]){console.log("--",name);run({side:7,T:14,bodies:['a'],em,ph,each:(t,P)=>{const i=at(P,'a');console.log(String(t).padStart(2),P.slice(0,i).map(s).join(" ").padStart(46)," ",s(P[i])," ",P.slice(i+1).map(s).join(" "))}})}
// conserved? points and rays on a line long enough, one body, pair let go once, against silent
for(const ph of [997,996])for(const T of [40,80,160,161]){const g=e=>{const P=run({side:200,T,bodies:['a'],em:e,ph});const i=at(P,'a');return[i,P.length-i-1]};const a=g({}),b=g({a:{k:1000}});console.log(`pair at tick ${1000-ph}, after ${T}: points lost left ${a[0]-b[0]} right ${a[1]-b[1]}`)}

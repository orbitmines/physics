import {run,at,V} from "./fold3.mjs";
const a_=Object.fromEntries(process.argv.slice(2).map(q=>q.split("=")));V.hold=a_.hold!='no';V.one=a_.one=='yes';V.emit=a_.emit??'all';const gap=+a_.gap,T=+a_.T,E=k=>k=="0"?null:k[0]=="s"?{s:+k.slice(1)}:{k:+k},S=a_.a[0]=="s"||a_.b[0]=="s"?6:2;
const acc=Array.from({length:T+1},()=>[0,0,0]);const go=(em,sg,q)=>run({gap,T,side:Math.ceil(T/4)+150,em,ph:q,seed:q+1,each:(t,P)=>{const i=at(P,'a'),j=at(P,'b');acc[t][0]+=sg*i/S;acc[t][1]+=sg*(j-i-1)/S;acc[t][2]+=sg*(P.length-1-j)/S}});
const em={};if(E(a_.a))em.a=E(a_.a);if(E(a_.b))em.b=E(a_.b);for(let q=0;q<S;q++){go({},1,q);go(em,-1,q)}
const m=t=>[0,1,2].map(i=>(acc[t-1][i]+2*acc[t-2][i]+acc[t-3][i])/4);const pts=(a_.at??"100,200,400,600,800,1000,1200,1600").split(",").map(Number).filter(t=>t<=T);
console.log(`hold ${V.hold} one ${V.one} emit ${V.emit} gap ${gap} (${(gap*1.5).toFixed(0)} pts) a ${a_.a} b ${a_.b} | lost left/between/right: `+pts.map(t=>`${t}: ${m(t).map(x=>x.toFixed(1)).join("/")}`).join("  "));

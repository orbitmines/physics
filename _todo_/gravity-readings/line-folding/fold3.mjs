// ONE LINE, EXACT: real folding, mirror-symmetric (every meeting folds its two points; a run of them folds into one). Nothing random but the emission, if asked.
export const V={hold:true,one:false,emit:'all'};
export function tick(P,st={}){const n=P.length,m=new Array(n).fill(0);for(let i=0;i<n-1;i++)m[i]=Math.min(P[i].r,P[i+1].l);const R=P.map((p,i)=>p.r-m[i]),L=P.map((p,i)=>p.l-(i?m[i-1]:0)),r=new Array(n).fill(0),l=new Array(n).fill(0);let oL=0,oR=0;for(let i=0;i<n;i++){if(i<n-1)r[i+1]+=R[i];else oR+=R[i];if(i)l[i-1]+=L[i];else oL+=L[i]}
 const Q=[];if(oL)Q.push({r:0,l:oL});let i=0;while(i<n){let j=i,a=r[i],b=l[i],bod=P[i].b;while(j<n-1&&m[j]>0){j++;a+=r[j];b+=l[j];if(P[j].b){if(bod)bod=[].concat(bod,P[j].b);else bod=P[j].b}}
  if(bod&&!V.hold&&j==i&&!a&&!b&&!P[i].r&&!P[i].l)(st.own=(st.own||0)+1,Q.push({r:1,l:1,b:bod}));else if(j>i||bod||a||b||P[i].r||P[i].l)Q.push(bod?{r:a,l:b,b:bod}:{r:a,l:b});else Q.push({r:0,l:1},{r:1,l:0});
  for(let k=i;k<=j;k++)if(P[k].b)for(const B of [].concat(P[k].b))st[B]=(m[k]||0)-(k?m[k-1]:0);i=j+1}
 if(oR)Q.push({r:oR,l:0});return Q}
const N0=k=>Array.from({length:k},()=>({r:0,l:0}));export const at=(P,b)=>P.findIndex(p=>p.b&&[].concat(p.b).includes(b));
export function rng(s){return()=>{s=(s*48271)%2147483647;return s/2147483647}}
// em: {a:{k}|{s}} emission every k ticks or at a chance s a tick; steps: {b: j} one point right every j ticks (and it does not emit that tick)
export function run({gap=30,side=200,T=150,em={},steps={},bodies=['a','b'],seed=1,ph=0,each}){let P=[...N0(side),{r:0,l:0,b:bodies[0]}];if(bodies[1])P.push(...N0(gap),{r:0,l:0,b:bodies[1]});P.push(...N0(side));const q=rng(seed*7919+13);for(let t=1;t<=T;t++){const st={};P=tick(P,st);const moved={};for(const b in steps)if(t%steps[b]==0){const i=at(P,b);if(P[i+1]&&!P[i+1].b){const B=P[i].b;delete P[i].b;P[i+1].b=B;moved[b]=true}}
 for(const b in em){const e=em[b],go=e.k?(t+ph)%e.k==0:q()<e.s;if(go&&!moved[b]){const i=at(P,b),p=P[i];if(V.emit=='empty'&&(p.r||p.l))continue;if(V.one){p.r=Math.max(1,p.r);p.l=Math.max(1,p.l)}else{p.r++;p.l++}}}each?.(t,P,st)}return P}

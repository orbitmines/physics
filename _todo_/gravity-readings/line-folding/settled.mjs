// Whole-point vacuum, settled, averaged, NO box: one way carries a stream n through it. solve x (forward) and y (opposite) on that axis and r on the others.
// the stream is the conserved difference x-y=n. per axis folds xy; creation P=prod(1-way). each way settled: P = folds on its axis (a way lost = a way made)
for(const D of [8,96,1e4,1e6]){const solve=n=>{// P=r^2 ; y(y+n)=P ; P=(1-r+r^2)^(D-2) * (1-x+xy)(1-y+xy)
 let lo=1e-14,hi=.6;for(let i=0;i<200;i++){const r=Math.sqrt(lo*hi),P=r*r,y=P*2/(n+Math.sqrt(n*n+4*P)),x=y+n,f=(D-2)*Math.log1p(-r+r*r)+Math.log(Math.max(1e-300,(1-x+P)*(1-y+P)))-Math.log(P);if(f>0)lo=r;else hi=r}const r=Math.sqrt(lo*hi);return{r,P:r*r}};
 const v=solve(0),ms=[1e-4,1e-3,1e-2,.1,.3,1,3,10,30,100].filter(m=>m*v.r<.9),g=ms.map(m=>(v.P-solve(m*v.r).P)/v.P);
 console.log(`ways ${D} rho ${v.r.toExponential(2)} | stream/rho ${ms.join(" ")} | creation lost, share ${g.map(x=>x.toExponential(1)).join(" ")} | power ${g.slice(1).map((x,i)=>(Math.log(x/g[i])/Math.log(ms[i+1]/ms[i])).toFixed(2)).join(" ")}`)}

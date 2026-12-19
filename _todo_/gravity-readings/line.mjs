// one line (a way and its opposite), vacuum rho, source adds s to both every tick; creation's answer is the same on both ways so only their difference is read. does the difference come out whole, and when?
for(const rho of [.142,.06,.044]){const N=801,h=400,s=.001;let a=new Float64Array(N).fill(rho),b=new Float64Array(N).fill(rho);const back=rho*rho,out=[];
for(let t=1;t<=60000;t++){const A=new Float64Array(N).fill(rho),B=new Float64Array(N).fill(rho);const m=new Float64Array(N+1);for(let x=0;x<N-1;x++)m[x]=a[x]*b[x+1];
 for(let x=0;x<N;x++){const l=a[x]-(x<N-1?m[x]:a[x]*rho),r=b[x]-(x>0?m[x-1]:b[x]*rho);if(x<N-1)A[x+1]=l+back;if(x>0)B[x-1]=r+back}
 a=A;b=B;a[h]+=s;b[h]+=s;if([10,40,200,2000,60000].includes(t))out.push(`t${t}: `+[1,3,5,10,20,40,80].map(R=>((a[h+R]-b[h+R])/s).toFixed(3)).join(" "))}
console.log(`rho ${rho}: way minus opposite, over what is put in, at R 1 3 5 10 20 40 80\n   `+out.join("\n   "))}

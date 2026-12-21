// THE CONTINUOUS LEVEL OF ONE SPANNING BODY (spans-many.c EDGE 1, LIT 1, BACK 3), carrying what spans-mean.c dropped: a held point is lit in exactly the worlds it is held in.
// Per point n: H[n] = chance it is held; Ah[n][d], Af[n][d] = chance way d is lit GIVEN held / GIVEN free; Q[n][e] = chance n AND its neighbour across way e are both held
// (the PAIR, carried because a point is only ever taken in over an edge from a held one: a fold makes a held pair, a hand-back breaks the pairs it was in; measured .183 in the
// discrete run against .045 for independent points). P(j held | n held) = Q/Hn, P(j held | n free) = (Hj - Q)/(1 - Hn). Three points together: from the pairs (j's state given n's only).
// Steps as the discrete code, in its order: fold (one point a tick at most), trades and move (state by state), creation (state by state, handed to the neighbours' state
// by the same nesting), hand-back where all lines are dark (in the held state), lighting (held state only). args: n2 N T p   env WARM
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
int W,h,N,np,o[200][3];int*nb;
#define I(x,y,z) ((((x)%N)+N)%N+N*((((y)%N)+N)%N+N*((((z)%N)+N)%N)))
static double*H;
static double*Q;
static inline double phh(int n,int e){return H[n]>1e-300?fmin(1,fmax(0,Q[(size_t)n*W+e]/H[n])):0;} // P(nb[n][e] held | n held)
static inline double phf(int n,int e){int j=nb[n*W+e];return H[n]<1?fmin(1,fmax(0,(H[j]-Q[(size_t)n*W+e])/(1-H[n]))):0;} // P(nb[n][e] held | n free)
int main(int c,char**v){int n2=atoi(v[1]);N=atoi(v[2]);int T=atoi(v[3]);double p=atof(v[4]);int warm=getenv("WARM")?atoi(getenv("WARM")):600;
 if(n2!=102)return 1;{int u[12][3]={{1,1,0},{1,-1,0},{1,0,1},{1,0,-1},{0,1,1},{0,1,-1},{1,0,0},{1,0,0},{0,1,0},{0,1,0},{0,0,1},{0,0,1}};W=24;for(int d=0;d<12;d++)for(int j=0;j<3;j++){o[d][j]=u[d][j];o[23-d][j]=-u[d][j];}}
 h=W/2;np=N*N*N;nb=malloc(4L*np*W);for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++)for(int d=0;d<W;d++)nb[I(x,y,z)*W+d]=I(x+o[d][0],y+o[d][1],z+o[d][2]);
 size_t S=8L*np*W;double*Ah=malloc(S),*Af=malloc(S),*Bh=malloc(S),*Bf=malloc(S),*Fh=malloc(8L*np*h),*Ff=malloc(8L*np*h),*Ch=malloc(S),*Cf=malloc(S);
 int(*tr)[4]=malloc(16*400000),nt=0;for(int a=0;a<W;a++)for(int q=a+1;q<W;q++)for(int e=a+1;e<W;e++)for(int f=e+1;f<W;f++)if(e!=q&&f!=q&&o[a][0]+o[q][0]==o[e][0]+o[f][0]&&o[a][1]+o[q][1]==o[e][1]+o[f][1]&&o[a][2]+o[q][2]==o[e][2]+o[f][2]){int w[4]={a,q,e,f};memcpy(tr[nt++],w,16);}
 double lo=1e-6,hi=.9;for(int i=0;i<100;i++){double r=(lo+hi)/2,b=r*(1-r),d=(1-b)*(1-b),t=1-d;if(d*(1-t)*pow(1-d*t,h-1)>r-b)lo=r;else hi=r;}
 for(size_t i=0;i<(size_t)np*W;i++)Ah[i]=Af[i]=lo;H=calloc(np,8);H[0]=1;Q=calloc((size_t)np*W,8);double*xe=calloc((size_t)np*W,8);srand(7);double*cu=malloc(8L*np),*rt=malloc(8L*np);
 int M=N/4;double*fx=calloc(M,8),*cn=calloc(M,8),*ra=calloc(M,8),*ur=malloc(24L*np);int*sl=malloc(4L*np);
 for(int n=0;n<np;n++){double q[3],r=0;int x[3]={n%N,n/N%N,n/N/N};for(int j=0;j<3;j++){q[j]=x[j]-N*rint((double)x[j]/N);r+=q[j]*q[j];}r=sqrt(r);sl[n]=r<.5||r>=2*M?-1:(int)(r/2);for(int j=0;j<3;j++)ur[3*n+j]=r?q[j]/r:0;if(sl[n]>=0){cn[sl[n]]++;ra[sl[n]]+=r;}}
 double hb=0;long hc=0,nf=0;
 for(int t=0;t<warm+T;t++){
  // /1: the body takes in at most one point a tick (as spans-mean.c), the new point keeps its free rays
  if(t>=50){double C=0;memset(cu,0,8L*np);memset(xe,0,8L*np*W);for(int i=0;i<np;i++){if(H[i]<1e-9)continue;for(int d=0;d<W;d++){int u=nb[i*W+d];if(H[u]>=1)continue;
     double ph=phh(i,d);xe[(size_t)u*W+W-1-d]+=H[i]*Ah[i*W+d]*(1-ph)*Af[u*W+W-1-d];double x=H[i]*Ah[i*W+d]*(1-ph)*Af[u*W+W-1-d];cu[u]+=x;C+=x;}}
   if(C>1e-12){double P=1-exp(-C),K=C/P;for(int u=0;u<np;u++){rt[u]=0;if(cu[u]<=0)continue;double kb=0;for(int d=0;d<W;d++){int j=nb[u*W+d];double a=phf(u,d);kb+=Af[u*W+d]*(a*Ah[j*W+W-1-d]+(1-a)*Af[j*W+W-1-d]);}
     double r=P*cu[u]/C*K/(K+kb*(W-1.)/W);if(r>1-H[u])r=1-H[u];rt[u]=r;}
    for(int u=0;u<np;u++)if(rt[u]>0){double X=0;for(int e=0;e<W;e++)X+=xe[(size_t)u*W+e];for(int e=0;e<W;e++){int j=nb[u*W+e];double w=X>0?xe[(size_t)u*W+e]/X:0,pf=phf(u,e),dq=rt[u]*(w+(1-w)*pf);Q[(size_t)u*W+e]+=dq;Q[(size_t)j*W+W-1-e]+=dq;}}
    for(int u=0;u<np;u++)if(rt[u]>0){double hn=H[u]+rt[u];for(int d=0;d<W;d++)Ah[u*W+d]=(H[u]*Ah[u*W+d]+rt[u]*Af[u*W+d])/hn;H[u]=hn;}}}
  // trades and move, state by state; the point behind is in its state given ours by the nesting
  for(int i=0;i<nt;i++){int q=i+rand()%(nt-i),y[4];memcpy(y,tr[i],16);memcpy(tr[i],tr[q],16);memcpy(tr[q],y,16);}
  for(int n=0;n<np;n++)for(int s=0;s<2;s++){double*b=(s?Bh:Bf)+(size_t)n*W,*An=(s?Ah:Af)+(size_t)n*W;
   for(int d=0;d<W;d++){int j=nb[n*W+W-1-d];double a=s?phh(n,W-1-d):phf(n,W-1-d);b[d]=(a*Ah[j*W+d]+(1-a)*Af[j*W+d])*(1-An[W-1-d]);}
   for(int i=0;i<nt;i++){int*w=tr[i];double x=b[w[0]],y=b[w[1]],e=b[w[2]],f=b[w[3]],q=.5*(x*y*(1-e)*(1-f)-(1-x)*(1-y)*e*f);b[w[0]]-=q;b[w[1]]-=q;b[w[2]]+=q;b[w[3]]+=q;}}
  // hand-back where all lines are dark (read before creation, as dk)
  double*dk=rt;for(int n=0;n<np;n++){double q=1;for(int d=0;d<h;d++)q*=(1-Bh[(size_t)n*W+d])*(1-Bh[(size_t)n*W+W-1-d]);dk[n]=n==0?0:q;}
  // creation, state by state: a point's line made where both its ways and the neighbours' along it are dark; lights the neighbours' rays
  for(int n=0;n<np;n++)for(int s=0;s<2;s++){double*b=(s?Bh:Bf)+(size_t)n*W,*F=(s?Fh:Ff)+(size_t)n*h;double z[100],g[100],pre[101],suf=1;pre[0]=1;
   for(int d=0;d<h;d++){int j1=nb[n*W+d],j2=nb[n*W+W-1-d];double a1=s?phh(n,d):phf(n,d),a2=s?phh(n,W-1-d):phf(n,W-1-d);double q=(1-b[d])*(1-b[W-1-d]);
    double r=(1-(a1*Bh[(size_t)j1*W+d]+(1-a1)*Bf[(size_t)j1*W+d]))*(1-(a2*Bh[(size_t)j2*W+W-1-d]+(1-a2)*Bf[(size_t)j2*W+W-1-d]));z[d]=1-q*(1-r);g[d]=q*r;pre[d+1]=pre[d]*z[d];}
   for(int d=h-1;d>=0;d--){F[d]=g[d]*pre[d]*suf;suf*=z[d];}}
  memcpy(Ch,Bh,S);memcpy(Cf,Bf,S);
  // what n's creation gives the neighbour j along d, in j's state: by Bayes on the nesting, P(n s | j s')
  for(int j=0;j<np;j++)for(int d=0;d<W;d++){int n=nb[j*W+W-1-d];int dd=d<h?d:W-1-d;for(int s=0;s<2;s++){double pnh=s?phh(j,W-1-d):phf(j,W-1-d);double f=pnh*Fh[(size_t)n*h+dd]+(1-pnh)*Ff[(size_t)n*h+dd];
    double*b=(s?Ch:Cf)+(size_t)j*W;b[d]+=f*(1-b[d])/(1-b[d]+1e-300)*1;}}
  // hand-back: those points leave the held state with what creation gave them (their own rays were dark)
  for(int n=0;n<np;n++){if(H[n]<=0||dk[n]<=0)continue;for(int e=0;e<W;e++){int j=nb[n*W+e];double dq=Q[(size_t)n*W+e]*dk[n];Q[(size_t)n*W+e]-=dq;Q[(size_t)j*W+W-1-e]-=dq;}double m=H[n]*dk[n],hf=1-H[n];for(int d=0;d<W;d++){double gv=Ch[(size_t)n*W+d]-Bh[(size_t)n*W+d];if(gv<0)gv=0;Cf[(size_t)n*W+d]=(hf*Cf[(size_t)n*W+d]+m*gv)/(hf+m);}H[n]-=m;}
  {double*y;y=Ah;Ah=Ch;Ch=y;y=Af;Af=Cf;Cf=y;}
  // lighting: held state only
  for(int n=0;n<np;n++)if(H[n]>0)for(int d=0;d<W;d++)Ah[(size_t)n*W+d]+=(1-Ah[(size_t)n*W+d])*p;
  if(t>=warm){double q=0;for(int n=0;n<np;n++)q+=H[n];hb+=q;hc++;if(t%10==0){nf++;for(int n=0;n<np;n++)if(sl[n]>=0){double f=0;for(int d=0;d<W;d++)f+=(o[d][0]*ur[3*n]+o[d][1]*ur[3*n+1]+o[d][2]*ur[3*n+2])*(H[n]*Ah[(size_t)n*W+d]+(1-H[n])*Af[(size_t)n*W+d]);fx[sl[n]]+=f;}}}
  {long y=t;while(y>=10&&y%10==0)y/=10;if(y==1||y==2||y==5){double q=0;for(int n=0;n<np;n++)q+=H[n];fprintf(stderr,"%d:%.2f ",t,q);}}
 }
 {int Z=N/2;double*hh=calloc(Z,8),*c2=calloc(Z,8);for(int n=0;n<np;n++){double r=0;int x[3]={n%N,n/N%N,n/N/N};for(int j=0;j<3;j++){double q=x[j]-N*rint((double)x[j]/N);r+=q*q;}int k=sqrt(r)+.5;if(k>=Z)continue;c2[k]++;hh[k]+=H[n];}
  fprintf(stderr,"\nSHELL");for(int k=0;k<Z;k++)fprintf(stderr," %.3f",c2[k]?hh[k]/c2[k]:0);fprintf(stderr,"\n");}
 printf("{\"held\":%.3f,\"rho0\":%.5f,\"F\":[",hb/hc,lo);for(int q=1;q<M;q++){double r=ra[q]/cn[q];printf("%s[%.2f,%.4f]",q>1?",":"",r,fx[q]/cn[q]/nf*4*M_PI*r*r/(1-4/3.*M_PI*r*r*r/N/N/N));}printf("]}\n");}

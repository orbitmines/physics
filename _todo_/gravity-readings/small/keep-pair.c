// Two bodies k steps apart along (1,1,1) in the vacuum of keep.c (turn keeps number and heading; creation lights the neighbours, all or none), held. Read on each body's OWN point: the edges
// of it that meet, toward the other less away (what folds it). p, s the chance a way is lit (<0: no such body); em 0 it lights its own rays, 1 the neighbour's (/S.1); turn 1 G's exchange
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
typedef uint8_t u8;static uint64_t s0;static inline uint32_t rn(){s0^=s0<<13;s0^=s0>>7;s0^=s0<<17;return s0>>32;}static inline double U(){return rn()/4294967296.;}
int main(int c,char**v){int turn=atoi(v[1]),gate=atoi(v[2]),em=atoi(v[3]),N=atoi(v[4]),k=atoi(v[5]);double p[2]={atof(v[6]),atof(v[7])};long T=atol(v[8]);s0=88172645463325252ULL*(2*atoi(v[9])+1);for(int i=0;i<50;i++)rn();
int o[8][3],L[8];for(int d=0;d<8;d++)for(int j=0;j<3;j++)o[d][j]=(d>>j&1)?1:-1;int C=N*N*N;for(int d=0;d<8;d++)L[d]=o[d][0]+N*(o[d][1]+N*o[d][2]);
static u8 alt[256][72];static int na[256];for(int a=0;a<256;a++)for(int b=0;b<256;b++){if(__builtin_popcount(a)!=__builtin_popcount(b))continue;int q[3]={0};for(int d=0;d<8;d++)for(int j=0;j<3;j++)q[j]+=((a>>d&1)-(b>>d&1))*o[d][j];if(turn==1||(!q[0]&&!q[1]&&!q[2]))alt[a][na[a]++]=b;}
int pad=2*N*N;u8*A=(u8*)calloc(C+2*pad,1)+pad,*B=(u8*)calloc(C+2*pad,1)+pad,*F=(u8*)calloc(C+2*pad,1)+pad,*in=(u8*)calloc(C+2*pad,1)+pad;int*P=malloc(4*C),*E=malloc(4*C),np=0,ne=0;int a0=N/2-k/2,b[2]={a0*(1+N+N*N),(a0+k)*(1+N+N*N)};
int par=a0&1;for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++)if(!((x^y)&1)&&!((y^z)&1)){int i=x+N*(y+N*z);if(x<1||y<1||z<1||x>=N-1||y>=N-1||z>=N-1)E[ne++]=i;else{in[i]=255;P[np++]=i;}}
double rho=gate?.36:.213,rs=0;long rc=0;for(int n=0;n<np;n++){u8 q=0;for(int d=0;d<8;d++)if(U()<rho)q|=1<<d;A[P[n]]=q;}
double g[2]={0},g2[2]={0},bl[2]={0};int nb=0;long warm=2000,BL=T/50;
for(long t=0;t<warm+T;t++){uint32_t th=rho*65536;for(int n=0;n<ne;n++){u8 q=0;for(int d=0;d<8;d+=2){uint32_t r=rn();q|=((r&65535)<th)<<d|((r>>16)<th)<<(d+1);}A[E[n]]=q;}
 if(t>=warm){for(int j=0;j<2;j++){int i=b[j];double w=0;for(int d=0;d<8;d++)if((A[i]>>d&1)&&(A[i+L[d]]>>(7-d)&1))w+=(o[d][0]+o[d][1]+o[d][2])/3.;bl[j]+=j?-w:w;}
  if((t-warm)%BL==BL-1){nb++;for(int j=0;j<2;j++){double x=bl[j]/BL;g[j]+=x;g2[j]+=x*x;bl[j]=0;}}}
 memset(B,0,C);for(int d=0;d<8;d++){int l=L[d];u8 m=1<<d;int e=7-d;for(int i=0;i<C;i++){u8 x=A[i-l],y=A[i];B[i]|=(x&m)&~(u8)(((y>>e)&1)<<d);}}for(int i=0;i<C;i++)B[i]&=in[i];
 for(int n=0;n<np;n++){int i=P[n];u8 a=B[i];if(na[a]>1)B[i]=alt[a][((uint64_t)rn()*na[a])>>32];}
 if(!gate)for(int i=0;i<C;i++)F[i]=B[i]?0:in[i];else for(int i=0;i<C;i++){u8 a=B[i],r=((a&1)<<7)|((a&2)<<5)|((a&4)<<3)|((a&8)<<1)|((a&16)>>1)|((a&32)>>3)|((a&64)>>5)|((a&128)>>7);F[i]=in[i]&~(a|r);}
 for(int j=0;j<2;j++)if(p[j]>=0)F[b[j]]=0;
 // all or none: every way it would light must be dark there
 {static u8*K=0;if(!K)K=(u8*)calloc(C+2*pad,1)+pad;memset(K,0,C);for(int d=0;d<8;d++){int l=L[d];u8 m=1<<d;for(int i=0;i<C;i++)K[i]|=B[i+l]&F[i]&m;}for(int i=0;i<C;i++)F[i]=K[i]?0:F[i];}
 memcpy(A,B,C);for(int d=0;d<8;d++){int l=L[d];u8 m=1<<d;for(int i=0;i<C;i++)A[i]|=F[i-l]&m;}
 for(int j=0;j<2;j++)if(p[j]>0)for(int d=0;d<8;d++)if(U()<p[j])A[b[j]+(em?L[d]:0)]|=1<<d;
 if(t%20==0&&t>200){long q=0;for(int n=0;n<np;n++)q+=__builtin_popcount(A[P[n]]);double r=q/8./np;rho+=.05*(r-rho);if(t>=warm){rs+=r;rc++;}}}
double e[2];for(int j=0;j<2;j++){g[j]/=nb;e[j]=sqrt((g2[j]/nb-g[j]*g[j])/(nb-1));}
printf("{\"turn\":%d,\"gate\":%d,\"em\":%d,\"N\":%d,\"k\":%d,\"p\":%g,\"s\":%g,\"T\":%ld,\"rho\":%.4f,\"toward\":[%.6f,%.6f],\"err\":[%.6f,%.6f]}\n",turn,gate,em,N,k,p[0],p[1],T,rs/rc,g[0],g[1],e[0],e[1]);}

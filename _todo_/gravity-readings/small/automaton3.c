// TWO BODIES IN THE AUTOMATON, THE FORCE READ AS /S.v READS IT: the step from a body's own point into the hub that swallows it (Vertex.sinks).
// Differs from automaton2.c (ARR=1) in two things, both as Space.ray / G.ray have them:
//   the turn is an EXCHANGE (Ray.exchange): at a point, a ray drawn onto folded way e takes way e, and the ray of way e takes its way. One ray a way, none merged by /c.
//     EX=0 keeps automaton2's turn (two may land on one way, as one).
//   the bodies' points may be SWALLOWED like any other: each such swallow is counted with its direction, and the body put back at its place (the static force; no motion is run).
//   Left in the hub instead, a source's point never creates, and is handed back only when its keeper creates with it on top: a lone body stayed folded for good.
// Positions fixed, wrapped BCC8, everything read on the tick's state but /2, which also needs that nothing arrives.
// args: N T warm p1 p2 D(coordinate units along x, even; 0 = body 1 alone) seed EX INIT
// prints mean sinks per tick, in steps: for each body, along the line toward the other (toward +) and across it, with errors from 40 blocks; share folded; lit; standing; and
// round body 1 alone the inflow by shell.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
static uint64_t s[2];static inline uint64_t nx(void){uint64_t a=s[0],b=s[1];s[0]=b;a^=a<<23;s[1]=a^b^(a>>18)^(b>>5);return s[1]+b;}
static inline double U(void){return (nx()>>11)*(1.0/9007199254740992.0);}
#define NBK 40
int main(int c,char**v){if(c<10)return 1;int N=atoi(v[1]);long T=atol(v[2]),warm=atol(v[3]);double pb[2]={atof(v[4]),atof(v[5])};int D=atoi(v[6]);long seed=atol(v[7]);int EX=atoi(v[8]);double INIT=atof(v[9]);
 if(N<4||N>400||N%2||D%2)return 1;
 s[0]=seed*0x9E3779B97F4A7C15ULL+1;s[1]=seed*7+12345;for(int i=0;i<20;i++)nx();
 int o[8][3],k=0;for(int a=-1;a<=1;a+=2)for(int b=-1;b<=1;b+=2)for(int q=-1;q<=1;q+=2){o[k][0]=a;o[k][1]=b;o[k][2]=q;k++;}
 long cube=(long)N*N*N;int*id=malloc(4*cube),*X=malloc(12*cube),np=0;
 for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++){int i=x+N*(y+N*z);id[i]=-1;if(((x-y)&1)==0&&((y-z)&1)==0){id[i]=np;X[3*np]=x;X[3*np+1]=y;X[3*np+2]=z;np++;}}
 size_t P=np;int*nb=malloc(32*P);for(int n=0;n<np;n++)for(int d=0;d<8;d++)nb[n*8+d]=id[(X[3*n]+o[d][0]+N)%N+N*((X[3*n+1]+o[d][1]+N)%N+N*((X[3*n+2]+o[d][2]+N)%N))];
 int h=(N/2)&~1,nbod=D>0?2:1,B[2];B[0]=id[(h-D/2+N)%N/2*2+N*(h+N*h)];B[1]=id[((X[3*B[0]]+D)%N)+N*(h+N*h)];
 unsigned char*A=calloc(P,1),*An=calloc(P,1),*M=calloc(P,1);int*F=calloc(8*P,4),*fi=malloc(4*P),*top=malloc(4*P),*nh=malloc(4*P),*ph=malloc(4*P),*ch=malloc(4*P),*hr=malloc(4*P),*off=malloc(4*P);double*bc=malloc(8*P);unsigned char*ret=calloc(P,1);
 for(int n=0;n<np;n++){fi[n]=top[n]=nh[n]=ph[n]=-1;for(int d=0;d<8;d++)if(U()<INIT)A[n]|=1<<d;}
 int S=N/2;double*fl=calloc(S,8),*ur=malloc(24*P);long*cn=calloc(S,8);int*sh=malloc(4*P);
 for(int n=0;n<np;n++){double q[3],r=0;for(int j=0;j<3;j++){q[j]=X[3*n+j]-X[3*B[0]+j];q[j]-=N*rint(q[j]/N);r+=q[j]*q[j];}r=sqrt(r);sh[n]=(int)(r/sqrt(3.)+.5);if(sh[n]>=S)sh[n]=-1;else cn[sh[n]]++;for(int j=0;j<3;j++)ur[3*n+j]=r>0?q[j]/r/sqrt(3.):0;}
 double al[2][NBK]={{0}},ac[2][NBK]={{0}},fo[2]={0},lit=0,sta=0;long nm=0;
 for(long t=0;t<warm+T;t++){memset(An,0,P);int nw=0;
  for(int n=0;n<np;n++){bc[n]=-1;ch[n]=-1;M[n]=0;ret[n]=0;}
  for(int n=0;n<np;n++)if(A[n])for(int d=0;d<8;d++)if((A[n]>>d&1)&&(A[nb[n*8+d]]>>(7-d)&1))M[n]|=1<<d;
  for(int n=0;n<np;n++){int out=A[n]&~M[n];if(!out)continue;double tot=0;for(int d=0;d<8;d++)tot+=F[n*8+d];
   int dst[8];unsigned char tr=0;for(int d=0;d<8;d++)dst[d]=d;
   if(tot>0){double worth=2*tot/8;for(int d=0;d<8;d++)if(out>>d&1){if(EX&&(tr>>d&1))continue;double r=U()*(1+8*worth);if(r>=1){int e=(int)((r-1)/worth);if(e>7)e=7;
      if(!EX)dst[d]=e;else if(e!=d&&!(tr>>e&1)){dst[d]=e;dst[e]=d;tr|=(1<<d)|(1<<e);}}}}
   for(int d=0;d<8;d++)if(out>>d&1)An[nb[n*8+dst[d]]]|=1<<dst[d];}
  // /2: no ray on it, none arriving, no source
  for(int n=0;n<np;n++)if(!A[n]&&!An[n]&&n!=B[0]&&!(nbod==2&&n==B[1])){ret[n]=1;memset(F+n*8,0,32);}
  // /1: the records (read from the next tick), the offers
  for(int n=0;n<np;n++)if(M[n])for(int d=0;d<8;d++)if(M[n]>>d&1){int u=nb[n*8+d];if(n>u)continue;double q=U();int here=U()<.5?n:u;F[here*8+(here==n?d:7-d)]++;
    if(fi[n]>=0||fi[u]>=0)continue;if(q>bc[n]){bc[n]=q;ch[n]=u;hr[n]=here;}if(q>bc[u]){bc[u]=q;ch[u]=n;hr[u]=here;}}
  for(int n=0;n<np;n++)if(ret[n]){An[n]=0xFF;off[nw++]=fi[n]>=0?n:top[n];}
  for(int n=0;n<np;n++){int u=ch[n];if(u<=n||ch[u]!=n)continue;int H=hr[n],b=H==n?u:n;
    /* a body's point would be carried into H: counted with its direction, the body put back at its place (the force at fixed places, a swallow an event) */
    {int i=b==B[0]?0:nbod==2&&b==B[1]?1:-1;if(i>=0){if(t>=warm){int bk=(int)((t-warm)*NBK/T);double q[2];for(int j=0;j<2;j++){q[j]=X[3*H+j]-X[3*b+j];q[j]-=N*rint(q[j]/N);}al[i][bk]+=(i?-q[0]:q[0])/sqrt(3.);ac[i][bk]+=q[1]/sqrt(3.);fo[i]++;}continue;}}
    fi[b]=H;nh[b]=top[H];ph[b]=-1;if(top[H]>=0)ph[top[H]]=b;top[H]=b;}
  for(int i=0;i<nw;i++){int b=off[i];if(b<0||fi[b]<0)continue;int H=fi[b];if(ph[b]>=0)nh[ph[b]]=nh[b];else top[H]=nh[b];if(nh[b]>=0)ph[nh[b]]=ph[b];fi[b]=nh[b]=ph[b]=-1;}
  for(int i=0;i<nbod;i++)for(int d=0;d<8;d++)if(U()<pb[i])An[nb[B[i]*8+d]]|=1<<d;
  {unsigned char*y=A;A=An;An=y;}
  if(t>=warm){nm++;
   if(t%8<2)for(int n=0;n<np;n++){lit+=__builtin_popcount(A[n]);sta+=fi[n]<0;int b=sh[n];if(b>0)for(int d=0;d<8;d++)if(A[n]>>d&1)fl[b]-=o[d][0]*ur[3*n]+o[d][1]*ur[3*n+1]+o[d][2]*ur[3*n+2];}}
 }
 long ns=0;for(long t=warm;t<warm+T;t++)ns+=t%8<2;
 printf("{\"N\":%d,\"T\":%ld,\"p\":[%g,%g],\"D\":%d,\"R\":%.3f,\"seed\":%ld,\"EX\":%d,\"lit\":%.4f,\"stand\":%.5f",N,T,pb[0],pb[1],D,D/sqrt(3.),seed,EX,lit/ns/np/8,sta/ns/np);
 for(int i=0;i<nbod;i++){double m[2]={0},e[2]={0};for(int b=0;b<NBK;b++){m[0]+=al[i][b]/T;m[1]+=ac[i][b]/T;}for(int b=0;b<NBK;b++){double x=al[i][b]*NBK/T-m[0],y=ac[i][b]*NBK/T-m[1];e[0]+=x*x;e[1]+=y*y;}
  printf(",\"body%d\":{\"toward\":%.6f,\"err\":%.6f,\"across\":%.6f,\"aerr\":%.6f,\"folded\":%.4f}",i+1,m[0],sqrt(e[0]/NBK/(NBK-1)),m[1],sqrt(e[1]/NBK/(NBK-1)),fo[i]/nm);}
 printf(",\"inflow\":[");for(int b=1;b<S;b++)printf("%s%.2f",b>1?",":"",cn[b]?fl[b]/ns/cn[b]*4*M_PI*b*b:0);printf("]}\n");}

// G AS AN AUTOMATON (the user, 2026-12-21: "local and decided based on the state of the current world, as if an automaton, fully local, no dependence on
// other things"). Every rule reads the world as the tick FOUND it; a way's next state is a function of its neighbourhood alone; a way holds one ray and is lit
// next tick if anything lights it (no counts, nothing jammed). G's rules, BCC8 (G's lattice), one sublattice, wrapped:
//   /1  two rays facing across an edge meet: both go, and one end (drawn even) records a fold on its exit toward the other (Vertex.fold's record).
//   /c  a ray that does not meet steps on: straight with weight 1, or across folded way d with weight worth_d (Vertex.worth, record spread over the ways),
//       TURN=0 onto that way's heading (Ray.turns as written), TURN=1 keeping its own heading.
//   /2  a point with no ray on it and no source (neutral, read on the tick's state) lights every exit and its record is cleared (CREATE, unfold).
//   /S.1 a source lights the NEIGHBOUR's ray on each heading it chooses (chance p a way), read on the tick's state like everything else.
// Left out here: the swallow itself (holding points: a closed box of fixed points), so `grow` and the space ledgers. Output: per tick parity, per shell, lit share and
// net outward heading, body less an identical world with p = 0 (same seed for the vacuum's draws: the draws are taken in a fixed order per point).
// args: N T warm p TURN seed
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
static uint64_t S[2];static inline uint64_t nx(uint64_t*s){uint64_t a=s[0],b=s[1];s[0]=b;a^=a<<23;s[1]=a^b^(a>>18)^(b>>5);return s[1]+b;}
static inline double U(uint64_t*s){return (nx(s)>>11)*(1.0/9007199254740992.0);}
int N,np,o[8][3];int*nb,*X;
int main(int c,char**v){N=atoi(v[1]);int T=atoi(v[2]),warm=atoi(v[3]);double p=atof(v[4]);int TURN=atoi(v[5]);long seed=atol(v[6]);
 int k=0;for(int a=-1;a<=1;a+=2)for(int b=-1;b<=1;b+=2)for(int q=-1;q<=1;q+=2){o[k][0]=a;o[k][1]=b;o[k][2]=q;k++;} // way 7-d is the opposite of d
 int*id=malloc(4L*N*N*N);np=0;X=malloc(12L*N*N*N);for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++){id[x+N*(y+N*z)]=-1;if(((x-y)&1)==0&&((y-z)&1)==0){id[x+N*(y+N*z)]=np;X[3*np]=x;X[3*np+1]=y;X[3*np+2]=z;np++;}}
 nb=malloc(32L*np);for(int n=0;n<np;n++)for(int d=0;d<8;d++){int x=(X[3*n]+o[d][0]+N)%N,y=(X[3*n+1]+o[d][1]+N)%N,z=(X[3*n+2]+o[d][2]+N)%N;nb[n*8+d]=id[x+N*(y+N*z)];}
 int body=id[N/2+N*(N/2+N*(N/2))];if(body<0)return 1;
 // two worlds: [0] with the body lit at p, [1] the same body at p = 0
 unsigned char*A[2],*An[2];int*F[2];for(int w=0;w<2;w++){A[w]=calloc(np,1);An[w]=calloc(np,1);F[w]=calloc(8L*np,4);}
 int B=N/2,*cn=calloc(B,4);double*lit[2][2],*out[2][2];for(int w=0;w<2;w++)for(int q=0;q<2;q++){lit[w][q]=calloc(B,8);out[w][q]=calloc(B,8);}long nt[2]={0};
 double*ur=malloc(24L*np);int*sh=malloc(4L*np);for(int n=0;n<np;n++){double q[3],r=0;for(int j=0;j<3;j++){q[j]=X[3*n+j]-X[3*body+j];q[j]-=N*rint(q[j]/N);r+=q[j]*q[j];}r=sqrt(r)/sqrt(3.);sh[n]=(int)(r+.5);if(sh[n]>=B)sh[n]=-1;else if(sh[n]>0)cn[sh[n]]++;for(int j=0;j<3;j++)ur[3*n+j]=r>0?q[j]/r/sqrt(3.)/sqrt(3.):0;}
 for(int w=0;w<2;w++){uint64_t s[2]={seed*0x9E3779B97F4A7C15ULL+1,seed*7+12345};for(int i=0;i<20;i++)nx(s);
  uint64_t bs[2]={seed*31+7,seed*131+9};  // the body's own draws, apart from the vacuum's
  for(int t=0;t<warm+T;t++){unsigned char*a=A[w],*an=An[w];int*f=F[w];memset(an,0,np);
   int par=t&1;
   for(int n=0;n<np;n++){
    unsigned char m=0;for(int d=0;d<8;d++)if((a[n]>>d&1)&&(a[nb[n*8+d]]>>(7-d)&1))m|=1<<d;
    // /c: rays that do not meet step on, through the record as the tick found it (folds written this tick are read next tick: the state is the tick's)
    double tot=0;for(int d=0;d<8;d++)tot+=f[n*8+d];double worth=2*tot/8;
    for(int d=0;d<8;d++)if((a[n]>>d&1)&&!(m>>d&1)){int to=nb[n*8+d],h=d;
      if(worth>0){double r=U(s)*(1+8*worth);if(r>=1){int e=(int)((r-1)/worth);if(e>7)e=7;to=nb[n*8+e];h=TURN?d:e;}}
      an[to]|=1<<h;}
    // /2: neutral as the tick found it - no ray on it and no source
    if(a[n]==0&&n!=body){an[n]|=0xFF;for(int d=0;d<8;d++)f[n*8+d]=0;}
   }
   /* /1 record, written for the next tick (the turn above read it as the tick found it) */
   for(int n=0;n<np;n++){
    unsigned char m=0;for(int d=0;d<8;d++)if((a[n]>>d&1)&&(a[nb[n*8+d]]>>(7-d)&1))m|=1<<d; // /1: meetings on this point's edges
    // the fold record of a meeting: one end, drawn even (the end is the lower-numbered point's draw, so each edge draws once)
    for(int d=0;d<8;d++)if(m>>d&1){int u=nb[n*8+d];if(n<u){if(U(s)<.5)f[n*8+d]++;else f[u*8+7-d]++;}}
   }
   // /S.1: the body lights the neighbour's ray on each heading it chooses, read on the tick's state
   if(w==0&&p>0)for(int d=0;d<8;d++)if(U(bs)<p)an[nb[body*8+d]]|=1<<d;
   if(w==1&&p>0)for(int d=0;d<8;d++)U(bs);
   if(t>=warm){nt[par]+=w==0;for(int n=0;n<np;n++){int b=sh[n];if(b<=0)continue;for(int d=0;d<8;d++)if(an[n]>>d&1){lit[w][par][b]+=1;out[w][par][b]+=o[d][0]*ur[3*n]+o[d][1]*ur[3*n+1]+o[d][2]*ur[3*n+2];}}}
   {unsigned char*y=A[w];A[w]=An[w];An[w]=y;}
  }}
 printf("{\"N\":%d,\"T\":%d,\"p\":%g,\"TURN\":%d,\"seed\":%ld,\"shells\":[",N,T,p,TURN,seed);
 for(int b=1;b<B;b++){printf("%s{\"R\":%d",b>1?",":"",b);for(int q=0;q<2;q++){double l0=lit[0][q][b]/cn[b]/8/nt[q],l1=lit[1][q][b]/cn[b]/8/nt[q],f0=out[0][q][b]/cn[b]/nt[q],f1=out[1][q][b]/cn[b]/nt[q];
   printf(",\"lit%d\":%.4f,\"lit%d_dark\":%.4f,\"flux%d\":%.4f",q,l0,q,l1,q,(f0-f1)*4*M_PI*b*b);}printf("}");}
 printf("]}\n");}

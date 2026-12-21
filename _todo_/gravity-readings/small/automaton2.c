// env XOR=1: a way is lit next tick where an ODD number of things light it (two onto one way cancel) - the XOR reading, looked at only.
// env BR=r: the body is every point within r steps; SG=g keeps only those whose offsets are all multiples of g (a sparse body).
// G AS AN AUTOMATON, WITH THE SWALLOW (automaton.c plus Vertex.fold / World.settle / Vertex.unfold as written). Every rule reads the tick's state.
//   /1  a meeting on an edge: both rays go; the edge's end drawn even (`here`) records a fold toward the other and, where BOTH points stand (alive), offers to swallow it.
//       Settled at once: each standing point goes with the offer of highest coin among those it made and was made (one coin per edge per tick); two points fold
//       where each went with the other - `here` holds the other.
//   /c  rays that do not meet step on (fixed positions: a way across a folded point is still that point's way, its ways its hub's); turn as automaton.c (TURN).
//   /2  a point with no ray and no source (as the tick found it) creates: lights its exits, clears its record, and hands back - itself where folded away, its last
//       held point where standing; a point handed back twice comes back once.
//   /S.1 the body lights the neighbour's ray, chance p a way. The body's point is held in place: it may take a point in, it is never taken in.
// Read per shell, per tick parity: share of points standing (space), and the pull - over points folded away, the step from each to its hub, along the way toward the body
// (what /S.v would move a body standing there by). Control: the same world with the body dark (p = 0). args: N T warm p TURN seed
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
static inline uint64_t nx(uint64_t*s){uint64_t a=s[0],b=s[1];s[0]=b;a^=a<<23;s[1]=a^b^(a>>18)^(b>>5);return s[1]+b;}
static inline double U(uint64_t*s){return (nx(s)>>11)*(1.0/9007199254740992.0);}
int N,np,o[8][3];int*nb,*X;
static double BR=0;static unsigned char*isb;static int XOR=0,ARR=0,NOBODY=0,TS=0;static double INIT=0;
int main(int c,char**v){XOR=getenv("XOR")?atoi(getenv("XOR")):0;ARR=getenv("ARR")?atoi(getenv("ARR")):0;NOBODY=getenv("NOBODY")?atoi(getenv("NOBODY")):0;TS=getenv("TS")?atoi(getenv("TS")):0;INIT=getenv("INIT")?atof(getenv("INIT")):0;BR=getenv("BR")?atof(getenv("BR")):0;N=atoi(v[1]);int T=atoi(v[2]),warm=atoi(v[3]);double p=atof(v[4]);int TURN=atoi(v[5]);long seed=atol(v[6]);
 int k=0;for(int a=-1;a<=1;a+=2)for(int b=-1;b<=1;b+=2)for(int q=-1;q<=1;q+=2){o[k][0]=a;o[k][1]=b;o[k][2]=q;k++;}
 int*id=malloc(4L*N*N*N);np=0;X=malloc(12L*N*N*N);for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++){id[x+N*(y+N*z)]=-1;if(((x-y)&1)==0&&((y-z)&1)==0){id[x+N*(y+N*z)]=np;X[3*np]=x;X[3*np+1]=y;X[3*np+2]=z;np++;}}
 nb=malloc(32L*np);for(int n=0;n<np;n++)for(int d=0;d<8;d++){int x=(X[3*n]+o[d][0]+N)%N,y=(X[3*n+1]+o[d][1]+N)%N,z=(X[3*n+2]+o[d][2]+N)%N;nb[n*8+d]=id[x+N*(y+N*z)];}
 int body=id[N/2+N*(N/2+N*(N/2))];
 isb=calloc(np,1);int nbody=0;for(int n=0;n<np;n++){double r=0;for(int j=0;j<3;j++){double q=X[3*n+j]-X[3*body+j];q-=N*rint(q/N);r+=q*q;}int sg=getenv("SG")?atoi(getenv("SG")):1,on=1;for(int j=0;j<3;j++){int q=X[3*n+j]-X[3*body+j];q-=N*(int)rint(q/(double)N);if(q%sg)on=0;}if(on&&sqrt(r)/sqrt(3.)<=BR+1e-9){isb[n]=1;nbody++;}}fprintf(stderr,"body points %d\n",nbody);
 int B=N/2,*cn=calloc(B,4);double*ur=malloc(24L*np);int*sh=malloc(4L*np);
 for(int n=0;n<np;n++){double q[3],r=0;for(int j=0;j<3;j++){q[j]=X[3*n+j]-X[3*body+j];q[j]-=N*rint(q[j]/N);r+=q[j]*q[j];}r=sqrt(r)/sqrt(3.);sh[n]=(int)(r+.5);if(sh[n]>=B)sh[n]=-1;else if(sh[n]>0)cn[sh[n]]++;for(int j=0;j<3;j++)ur[3*n+j]=r>0?q[j]/(r*sqrt(3.)):0;}
 double*fx[2][2];for(int w=0;w<2;w++)for(int q=0;q<2;q++)fx[w][q]=calloc(N,8);
 double*st[2][2],*pl[2][2],*pl2[2][2],*lt[2][2];long nt[2]={0};for(int w=0;w<2;w++)for(int q=0;q<2;q++){st[w][q]=calloc(B,8);pl[w][q]=calloc(B,8);pl2[w][q]=calloc(B,8);lt[w][q]=calloc(B,8);}
 unsigned char*A=calloc(np,1),*An=calloc(np,1);int*F=calloc(8L*np,4),*Fa=calloc(8L*np,4),*fi=malloc(4L*np),*top=malloc(4L*np),*nxh=malloc(4L*np),*pvh=malloc(4L*np),*ch=malloc(4L*np),*ret=malloc(4L*np);double*bc=malloc(8L*np),*coin=malloc(64L*np);
 /* ONLY=1: skip the control world (its numbers print as 0) */
 for(int w=0;w<(getenv("ONLY")?1:2);w++){uint64_t s[2]={seed*0x9E3779B97F4A7C15ULL+1,seed*7+12345},bs[2]={seed*31+7,seed*131+9};for(int i=0;i<20;i++){nx(s);nx(bs);}
  memset(A,0,np);memset(F,0,32L*np);for(int n=0;n<np;n++){fi[n]=top[n]=nxh[n]=pvh[n]=-1;}
  if(INIT>0)for(int n=0;n<np;n++)for(int d=0;d<8;d++)if(U(s)<INIT)A[n]|=1<<d;
  for(int t=0;t<warm+T;t++){memset(An,0,np);int par=t&1;
   if(TS&&w==0&&t%TS==0){long sd=0,li=0;double rs=0,ms=0;for(int n=0;n<np;n++){if(fi[n]<0)sd++;else if(sh[n]>0){rs+=sh[n];ms++;}for(int d=0;d<8;d++)li+=A[n]>>d&1;}fprintf(stderr,"t %d stand %.4f lit %.4f mean_R_folded %.2f\n",t,sd/(double)np,li/8.0/np,ms?rs/ms:0);}
   // /1 meetings and offers, settled at once
   memset(Fa,0,32L*np);
   for(int n=0;n<np;n++){bc[n]=-1;ch[n]=-1;ret[n]=0;}
   for(int n=0;n<np;n++)for(int d=0;d<8;d++){int u=nb[n*8+d];coin[n*8+d]=-1;if(n>u)continue;if(!((A[n]>>d&1)&&(A[u]>>(7-d)&1)))continue;
     double cn_=U(s);int here=U(s)<.5?n:u,there=here==n?u:n,dh=here==n?d:7-d;coin[n*8+d]=cn_;
     Fa[here*8+dh]++;                                  // the record, written for the next tick (the turn below reads the tick's)
     if(fi[here]>=0||fi[there]>=0)continue;            // a point folded away neither swallows nor is swallowed
     if(isb[there]&&!(NOBODY&&w==1))continue;                          // the body is held in place
     if(cn_>bc[here]){bc[here]=cn_;ch[here]=there;}if(cn_>bc[there]){bc[there]=cn_;ch[there]=here;}
     coin[n*8+d]=cn_+2*(here==n)+4;}                   // mark: an offer, and which end is `here`
   // /c and /2 read the tick's state
   for(int n=0;n<np;n++){unsigned char m=0;for(int d=0;d<8;d++)if((A[n]>>d&1)&&(A[nb[n*8+d]]>>(7-d)&1))m|=1<<d;
    double tot=0;for(int d=0;d<8;d++){tot+=F[n*8+d];}
    double worth=2*tot/8;
    for(int d=0;d<8;d++)if((A[n]>>d&1)&&!(m>>d&1)){int to=nb[n*8+d],h=d;
      if(worth>0){double r=U(s)*(1+8*worth);if(r>=1){int e=(int)((r-1)/worth);if(e>7)e=7;to=nb[n*8+e];h=TURN?d:e;}}
      if(XOR)An[to]^=1<<h;else An[to]|=1<<h;}
    if(!ARR&&A[n]==0&&(!isb[n]||(NOBODY&&w==1))){if(XOR)An[n]^=0xFF;else An[n]|=0xFF;for(int d=0;d<8;d++)F[n*8+d]=0;int back=fi[n]>=0?n:top[n];if(back>=0)ret[back]=1;}
   }
   /* ARR=1: /2 after /c and /4, as G orders them: a point creates only where no ray stood on it as the tick opened AND none arrives on it (fact (2): a ray present stops it) */
   if(ARR)for(int n=0;n<np;n++)if(A[n]==0&&An[n]==0&&(!isb[n]||(NOBODY&&w==1))){if(XOR)An[n]^=0xFF;else An[n]|=0xFF;for(int d=0;d<8;d++)F[n*8+d]=0;int back=fi[n]>=0?n:top[n];if(back>=0)ret[back]=1;}
   for(long i=0;i<8L*np;i++)F[i]+=Fa[i];
   // the swallows: two standing points that went with each other
   for(int n=0;n<np;n++)for(int d=0;d<8;d++){int u=nb[n*8+d];if(n>u)continue;double q=coin[n*8+d];if(q<4)continue;int here=(q-4)>=2?n:u,there=here==n?u:n;
     if(ch[here]==there&&ch[there]==here&&fi[here]<0&&fi[there]<0){fi[there]=here;nxh[there]=top[here];pvh[there]=-1;if(top[here]>=0)pvh[top[here]]=there;top[here]=there;ch[here]=ch[there]=-2;}}
   // hand-backs: stands again, out of its keeper's list (keeps what it holds itself)
   for(int n=0;n<np;n++)if(ret[n]&&fi[n]>=0){int kp=fi[n];if(pvh[n]>=0)nxh[pvh[n]]=nxh[n];else top[kp]=nxh[n];if(nxh[n]>=0)pvh[nxh[n]]=pvh[n];fi[n]=nxh[n]=pvh[n]=-1;}
   // /S.1
   for(int b_=0;b_<np;b_++)if(isb[b_])for(int d=0;d<8;d++){int body=b_;double r=U(bs);if(w==0&&r<p){if(XOR)An[nb[body*8+d]]^=1<<d;else An[nb[body*8+d]]|=1<<d;}}
   {unsigned char*y=A;A=An;An=y;}
   if(t>=warm){nt[par]+=w==0;for(int n=0;n<np;n++){int b=sh[n];if(b<=0)continue;if(fi[n]<0)st[w][par][b]++;else{int h=fi[n];double q=0;for(int j=0;j<3;j++){double dx=X[3*h+j]-X[3*n+j];dx-=N*rint(dx/N);q-=dx*ur[3*n+j];}q/=sqrt(3.);pl[w][par][b]+=q;pl2[w][par][b]+=q*q;}for(int d=0;d<8;d++)if(A[n]>>d&1){lt[w][par][b]++;fx[w][par][b]+=(o[d][0]*ur[3*n]+o[d][1]*ur[3*n+1]+o[d][2]*ur[3*n+2]);}}}
  }}
 printf("{\"N\":%d,\"T\":%d,\"p\":%g,\"TURN\":%d,\"seed\":%ld,\"shells\":[",N,T,p,TURN,seed);
 for(int b=1;b<B;b++){printf("%s{\"R\":%d",b>1?",":"",b);for(int q=0;q<2;q++){double n_=cn[b]*(double)nt[q];
   printf(",\"stand%d\":[%.4f,%.4f],\"lit%d\":[%.4f,%.4f],\"pull%d\":[%.5f,%.5f],\"flux%d\":[%.5f,%.5f],\"sd%d\":%.5f",q,st[0][q][b]/n_,st[1][q][b]/n_,q,lt[0][q][b]/n_/8,lt[1][q][b]/n_/8,q,pl[0][q][b]/n_,pl[1][q][b]/n_,q,fx[0][q][b]/n_*4*M_PI*b*b,fx[1][q][b]/n_*4*M_PI*b*b,q,sqrt(pl2[0][q][b]/n_)/sqrt(n_));}printf("}");}
 printf("]}\n");}

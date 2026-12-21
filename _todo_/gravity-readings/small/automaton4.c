// G'S WORLD IN C, IN TWO TIMINGS. SEQ=1: the passes in G's order, each reading what the one before left (World.tick) - to be checked against the real World (world-check.ts).
// SEQ=0: the automaton - meetings, the turn's record and the points' neutrality read as the tick found them (/2 also needs that nothing arrives).
// Turn: Ray.exchange, case by case. Swallows and hand-backs: World.settle. A body whose point is swallowed goes to the hub (World.commit) with CARRY=1; CARRY=0 counts the
// carry and puts it back. Wrapped BCC8, no growth, no /S.v momentum (its `sinks` reads the body's new, standing point: nought).
// args: N T warm p1 p2 D seed SEQ CARRY INIT.  D even, along x; 0 = one body; -1 = none.
// out: per tick means over T: lit, folded, meetings, creations; per body: carries a tick, mean carry toward the other and across (steps a tick, 40-block errors); separation.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
static uint64_t s[2];static inline uint64_t nx(void){uint64_t a=s[0],b=s[1];s[0]=b;a^=a<<23;s[1]=a^b^(a>>18)^(b>>5);return s[1]+b;}
static inline double U(void){return (nx()>>11)*(1.0/9007199254740992.0);}
#define NBK 40
int main(int c,char**v){if(c<11)return 1;int N=atoi(v[1]);long T=atol(v[2]),warm=atol(v[3]);double pb[2]={atof(v[4]),atof(v[5])};int D=atoi(v[6]);long seed=atol(v[7]);int SEQ=atoi(v[8]),CARRY=atoi(v[9]);double INIT=atof(v[10]);
 /* the timings the rules leave open, each on its own: REC=1 the turn reads this tick's folds, 0 the tick's opening record; CRE=0 a point creates where nothing arrives, 1 where also nothing stood on it;
    S1=1 a source lights before creation, so what it lights stops its neighbour creating, 0 after. RAW=1 with it: the 20 time blocks one by one. SHELL=1: the mean swallow step toward body 1 of EVERY point, by shell, 20 blocks */
 #define EV(n,d) (getenv(n)?atoi(getenv(n)):(d))
 int REC=EV("REC",SEQ),CRE=EV("CRE",!SEQ),S1=EV("S1",0),SHELL=EV("SHELL",0);
 if(N<4||N>400||N%2||(D>0&&D%2))return 1;
 s[0]=seed*0x9E3779B97F4A7C15ULL+1;s[1]=seed*7+12345;for(int i=0;i<20;i++)nx();
 int o[8][3],k=0;for(int a=-1;a<=1;a+=2)for(int b=-1;b<=1;b+=2)for(int q=-1;q<=1;q+=2){o[k][0]=a;o[k][1]=b;o[k][2]=q;k++;}
 size_t cube=(size_t)N*N*N;int*id=malloc(4*cube),*X=malloc(12*cube),np=0;
 for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++){int i=x+N*(y+N*z);id[i]=-1;if(((x-y)&1)==0&&((y-z)&1)==0){id[i]=np;X[3*np]=x;X[3*np+1]=y;X[3*np+2]=z;np++;}}
 size_t P=np;int*nb=malloc(32*P);for(int n=0;n<np;n++)for(int d=0;d<8;d++)nb[n*8+d]=id[(X[3*n]+o[d][0]+N)%N+N*((X[3*n+1]+o[d][1]+N)%N+N*((X[3*n+2]+o[d][2]+N)%N))];
 int h=(N/2)&~1,nbod=D>0?2:D==0,B[2];B[0]=id[((h-D/2)&~1)+N*(h+N*h)];if(D<0)B[0]=0;B[1]=id[(X[3*B[0]]+(D>0?D:0))%N+N*(h+N*h)];
 unsigned char*A=calloc(P,1),*An=calloc(P,1),*M=calloc(P,1),*src=calloc(P,1),*ret=calloc(P,1);int*F=calloc(8*P,4),*fi=malloc(4*P),*top=malloc(4*P),*nh=malloc(4*P),*ph=malloc(4*P),*ch=malloc(4*P),*hr=malloc(4*P),*off=malloc(4*P),*rec=malloc(32*P);double*bc=malloc(8*P);
 /* BR=r (steps): body 1 is every point within r of its place, SG=g only those whose offsets are multiples of g; held in place, all lit at p1. nm = its points */
 double BR=getenv("BR")?atof(getenv("BR")):0;int SG=EV("SG",1),*bp=malloc(4*P),nm=0;
 if(BR>0&&(CARRY||nbod!=1))return 1;
 for(int n=0;nbod&&n<np;n++){double q2=0;int on=1;for(int j=0;j<3;j++){int q=X[3*n+j]-X[3*B[0]+j];q-=N*(int)rint(q/(double)N);q2+=q*q;if(q%SG)on=0;}if(on&&sqrt(q2/3)<=BR+1e-9){bp[nm++]=n;src[n]=1;}}
 for(int i=0;i<nbod;i++)src[B[i]]=1;
 int KEEP=EV("KEEP",0),*dl=malloc(32*P);unsigned char*td=calloc(P,1);
 int MEETPT=EV("MEETPT",0),TRANSP=EV("TRANSP",0);
 #define SB 20
 /* HELD: what stands of the disturbance (facts 2 and 3), every tick a point IS folded, not the swallows: by shell, 0 folded, 1 folded with a ray on it (it cannot be handed back),
    2 the step to its hub toward body 1 (Vertex.sinks), 3 rays lit, 4 the record, 5 the net outward heading of its rays */
 #define NQ 6
 int NS=N/2;double*hd=calloc((size_t)NS*SB*NQ,8);long hn[SB]={0};double*sp=calloc(NS*SB,8),*ur=malloc(24*P);long*cn=calloc(NS,8);int*sh=malloc(4*P);
 for(int n=0;n<np;n++){double q[3],r=0;for(int j=0;j<3;j++){q[j]=X[3*n+j]-X[3*B[0]+j];q[j]-=N*rint(q[j]/N);r+=q[j]*q[j];}r=sqrt(r);sh[n]=(int)(r/sqrt(3.)+.5);if(sh[n]>=NS)sh[n]=0;cn[sh[n]]++;for(int j=0;j<3;j++)ur[3*n+j]=r>0?q[j]/r/sqrt(3.):0;}
 for(int n=0;n<np;n++){fi[n]=top[n]=nh[n]=ph[n]=-1;for(int d=0;d<8;d++)if(U()<INIT)A[n]|=1<<d;}
 double al[2][NBK]={{0}},ac[2][NBK]={{0}},ca[2]={0},lit=0,fol=0,met=0,cre=0,sep=0,travel[2][3]={{0}};long joined=0;
 for(long t=0;t<warm+T;t++){memset(An,0,P);int nw=0,nr=0;long me=0;
  for(int n=0;n<np;n++){bc[n]=-1;ch[n]=-1;M[n]=0;ret[n]=0;}
  for(int n=0;n<np;n++)if(A[n])for(int d=0;d<8;d++)if((A[n]>>d&1)&&(A[nb[n*8+d]]>>(7-d)&1))M[n]|=1<<d;
  for(int n=0;n<np;n++)if(M[n])for(int d=0;d<8;d++)if(M[n]>>d&1){int u=nb[n*8+d];if(n>u)continue;me++;double q=U();int here=U()<.5?n:u;rec[nr++]=here*8+(here==n?d:7-d);
    if(fi[n]>=0||fi[u]>=0)continue;if(q>bc[n]){bc[n]=q;ch[n]=u;hr[n]=here;}if(q>bc[u]){bc[u]=q;ch[u]=n;hr[u]=here;}}
  if(REC)for(int i=0;i<nr;i++)F[rec[i]]++;
  // the points a creation hands back are read before this tick's swallows in the automaton, after them in G's order
  #define SWALLOW for(int n=0;n<np;n++){int u=ch[n];if(u<=n||ch[u]!=n)continue;int H=hr[n],b=H==n?u:n;\
    if(src[b]&&nm>1)continue;\
    if(src[b]){int i=b==B[0]?0:1;double q[3];for(int j=0;j<3;j++){q[j]=X[3*H+j]-X[3*b+j];q[j]-=N*rint(q[j]/N);}\
      double dx=nbod==2?X[3*B[1-i]]-X[3*b]:1;dx-=N*rint(dx/N);if(t>=warm){int bk=(int)((t-warm)*NBK/T);ca[i]++;al[i][bk]+=(dx>=0?q[0]:-q[0])/sqrt(3.);ac[i][bk]+=q[1]/sqrt(3.);for(int j=0;j<3;j++)travel[i][j]+=q[j]/sqrt(3.);}\
      if(!CARRY)continue;if(src[H]){joined++;continue;}src[b]=0;src[H]=1;B[i]=H;}\
    if(SHELL&&t>=warm){double q=0;for(int j=0;j<3;j++){double dx=X[3*H+j]-X[3*b+j];dx-=N*rint(dx/N);q-=dx*ur[3*b+j];}sp[sh[b]*SB+(int)((t-warm)*SB/T)]+=q;}\
    fi[b]=H;nh[b]=top[H];ph[b]=-1;if(top[H]>=0)ph[top[H]]=b;top[H]=b;}
  #define EMIT for(int i=0;i<nbod;i++)for(int d=0;d<8;d++)if(U()<pb[i])An[nb[B[i]*8+d]]|=1<<d;\
  if(nm>1)for(int i=0;i<nm;i++)if(bp[i]!=B[0])for(int d=0;d<8;d++)if(U()<pb[0])An[nb[bp[i]*8+d]]|=1<<d;
  if(SEQ){SWALLOW}
  /* KEEP=1 (NOT the source's turn): a ray drawn onto folded way e steps along e and keeps its heading d, trading lanes with the parallel ray that would have landed there:
     one ray a way, none merged, none waits, and the net heading of all rays is conserved exactly by movement */
  if(KEEP){for(int n=0;n<np;n++)for(int d=0;d<8;d++)dl[n*8+d]=nb[n*8+d];memset(td,0,P);
   for(int n=0;n<np;n++){int out=A[n]&~M[n];if(!out)continue;double tot=0;for(int d=0;d<8;d++)tot+=F[n*8+d];if(tot<=0)continue;double worth=2*tot/8;
    for(int d=0;d<8;d++)if((out>>d&1)&&!(td[n]>>d&1)){double r=U()*(1+8*worth);if(r<1)continue;int e=(int)((r-1)/worth);if(e>7)e=7;if(e==d)continue;
     int to=nb[n*8+e],m=nb[to*8+7-d];if(td[m]>>d&1)continue;dl[m*8+d]=nb[n*8+d];dl[n*8+d]=to;td[n]|=1<<d;td[m]|=1<<d;}}
   for(int n=0;n<np;n++){int out=A[n]&~M[n];for(int d=0;d<8;d++)if(out>>d&1)An[dl[n*8+d]]|=1<<d;}}
  else for(int n=0;n<np;n++){int out=A[n]&~M[n];if(!out)continue;double tot=0;for(int d=0;d<8;d++)tot+=F[n*8+d];
   int dst[8],bound[8],occ[8];for(int d=0;d<8;d++)dst[d]=bound[d]=occ[d]=-1;double worth=2*tot/8;
   for(int d=0;d<8;d++)if(out>>d&1){if(bound[d]>=0){int g=bound[d];bound[d]=-1;dst[d]=g;occ[g]=d;continue;}
     int e=d;if(tot>0){double r=U()*(1+8*worth);if(r>=1){e=(int)((r-1)/worth);if(e>7)e=7;}}
     if(e!=d){int b_=0;for(int f=0;f<8;f++)b_|=bound[f]==e;
      if(b_)e=d;else if(occ[e]<0){if((out>>e&1)&&dst[e]<0)bound[e]=d;}else if(occ[e]==e){dst[e]=d;occ[d]=e;}else e=d;}
     dst[d]=e;occ[e]=d;}
   for(int d=0;d<8;d++)if(out>>d&1)An[nb[n*8+dst[d]]]|=1<<dst[d];}
  /* MEETPT=1: two rays stepping onto one point from opposite sides meet there, both go, the point is left neutral, nothing folds (World.meets_at_points; the page: "when two rays meet") */
  if(MEETPT)for(int n=0;n<np;n++)if(An[n])for(int d=0;d<4;d++)if((An[n]>>d&1)&&(An[n]>>(7-d)&1)){An[n]&=~(1<<d|1<<(7-d));me++;}
  if(S1)EMIT
  /* TRANSP=1: a source's own point works as the vacuum does, and creates (the page, G/S.2) */
  for(int n=0;n<np;n++)if(!An[n]&&(!CRE||!A[n])&&(TRANSP||!src[n])){ret[n]=1;memset(F+n*8,0,32);off[nw++]=fi[n]>=0?n:top[n];}
  for(int n=0;n<np;n++)if(ret[n])An[n]=0xFF;
  if(!REC)for(int i=0;i<nr;i++)F[rec[i]]++;
  if(!SEQ){SWALLOW}
  for(int i=0;i<nw;i++){int b=off[i];if(b<0||fi[b]<0)continue;int H=fi[b];if(ph[b]>=0)nh[ph[b]]=nh[b];else top[H]=nh[b];if(nh[b]>=0)ph[nh[b]]=ph[b];fi[b]=nh[b]=ph[b]=-1;}
  if(!S1)EMIT
  {unsigned char*y=A;A=An;An=y;}
  if(SHELL&&t>=warm&&t%6<2){int q_=(int)((t-warm)*SB/T);hn[q_]++;for(int n=0;n<np;n++){int b=sh[n];if(!b)continue;double*Q=hd+((size_t)b*SB+q_)*NQ;int l=__builtin_popcount(A[n]);Q[3]+=l;for(int d=0;d<8;d++){Q[4]+=F[n*8+d];if(A[n]>>d&1)Q[5]+=o[d][0]*ur[3*n]+o[d][1]*ur[3*n+1]+o[d][2]*ur[3*n+2];}
    if(fi[n]>=0){Q[0]++;Q[1]+=l>0;int H=fi[n];for(int j=0;j<3;j++){double dx=X[3*H+j]-X[3*n+j];dx-=N*rint(dx/N);Q[2]-=dx*ur[3*n+j];}}}}
  if(t>=warm){met+=me;cre+=nw;if(t%4<2){for(int n=0;n<np;n++){lit+=2*__builtin_popcount(A[n]);fol+=2*(fi[n]>=0);}}
   if(nbod==2){double r=0;for(int j=0;j<3;j++){double q=X[3*B[0]+j]-X[3*B[1]+j];q-=N*rint(q/N);r+=q*q;}sep+=sqrt(r/3);}}
 }
 printf("{\"N\":%d,\"T\":%ld,\"p\":[%g,%g],\"R\":%.3f,\"seed\":%ld,\"SEQ\":%d,\"CARRY\":%d,\"lit\":%.4f,\"folded\":%.4f,\"met\":%.4f,\"created\":%.4f",N,T,pb[0],pb[1],D/sqrt(3.),seed,SEQ,CARRY,lit/T/np/8,fol/T/np,met/T/np/4,cre/T/np);
 for(int i=0;i<nbod;i++){double m[2]={0},e[2]={0};for(int b=0;b<NBK;b++){m[0]+=al[i][b]/T;m[1]+=ac[i][b]/T;}for(int b=0;b<NBK;b++){double x=al[i][b]*NBK/T-m[0],y=ac[i][b]*NBK/T-m[1];e[0]+=x*x;e[1]+=y*y;}
  printf(",\"body%d\":{\"carried\":%.5f,\"toward\":%.6f,\"err\":%.6f,\"across\":%.6f,\"aerr\":%.6f,\"travel\":%.2f}",i+1,ca[i]/T,m[0],sqrt(e[0]/NBK/(NBK-1)),m[1],sqrt(e[1]/NBK/(NBK-1)),sqrt(travel[i][0]*travel[i][0]+travel[i][1]*travel[i][1]+travel[i][2]*travel[i][2]));}
 if(SHELL){printf(",\"REC\":%d,\"CRE\":%d,\"S1\":%d,\"shell\":[",REC,CRE,S1);for(int b=1;b<NS;b++){double m=0,e=0,w=T*(double)cn[b];for(int q=0;q<SB;q++)m+=sp[b*SB+q]/w;for(int q=0;q<SB;q++){double x=sp[b*SB+q]*SB/w-m;e+=x*x;}printf("%s[%.7f,%.7f]",b>1?",":"",m,sqrt(e/SB/(SB-1)));}printf("],\"held\":[");for(int b=1;b<NS;b++){printf("%s[",b>1?",":"");for(int z=0;z<NQ;z++){double m=0,e=0,x[SB];for(int q=0;q<SB;q++){x[q]=hn[q]&&cn[b]?hd[((size_t)b*SB+q)*NQ+z]/hn[q]/cn[b]:0;m+=x[q]/SB;}for(int q=0;q<SB;q++)e+=(x[q]-m)*(x[q]-m);printf("%s[%.7f,%.7f]",z?",":"",m,sqrt(e/SB/(SB-1)));}printf("]");}printf("]");if(EV("RAW",0)){printf(",\"raw\":[");for(int b=1;b<NS;b++)for(int q=0;q<SB;q++){printf("%s[",b>1||q?",":"");for(int z=0;z<NQ;z++)printf("%s%.6f",z?",":"",hn[q]&&cn[b]?hd[((size_t)b*SB+q)*NQ+z]/hn[q]/cn[b]:0);printf("]");}printf("]");}}
 printf(",\"points\":%d",nm);printf(",\"sep\":%.3f,\"joined\":%ld}\n",sep/T,joined);}

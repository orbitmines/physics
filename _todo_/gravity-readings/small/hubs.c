// spans-many.c with FOLDS BETWEEN VACUUM POINTS TOO, read as "a point folded away's ways are its hub's" (the user's pick, 2026-12-21: whichever yields flat curves).
// Every meeting on an edge (two rays head on, ANNIHILATE) offers a fold between the HUBS of its two ends (root of the folded_into chain); each hub goes with the
// offer of highest coin among all on its edges and the edges it holds; two hubs fold where each went with the other, the edge's initial end (way d < W/2 side) taking the other in.
// /2: a point nothing stands on (own lines all dark, dk) is handed back: a held one itself (with what it holds), a live one its last held. A body lights every way of every point
// under it (LIT 1). The body is HELD IN PLACE (as the films' held bodies): on an edge to the body the body is the one that takes in. Rays move as before, the place a ray stands
// is its way's place. env MANY BALL as before; VAC 0: vacuum folds left out (as spans-many EDGE1 LIT1 BACK3), 1: in.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
typedef uint64_t V __attribute__((vector_size(32)));typedef uint64_t u64;
static V s0,s1;static inline V rv(){V a=s0,b=s1;s0=b;a^=a<<23;s1=a^b^(a>>18)^(b>>5);return s1+b;}
static V bern(double p){V r={0};if(p>=1)return ~r;uint32_t q=p*(1<<20);for(int i=0;i<20;i++){V x=rv();if(q>>i&1)r|=x;else r&=x;}return r;}
static inline int pc(V x){return __builtin_popcountll(x[0])+__builtin_popcountll(x[1])+__builtin_popcountll(x[2])+__builtin_popcountll(x[3]);}
static inline void add(V*c,V x){for(int i=0;i<6;i++){V y=c[i]&x;c[i]^=x;x=y;}}
int main(int c,char**v){int n2=atoi(v[1]),N=atoi(v[2]);long T=atol(v[3]),sd=atol(v[4]);double p[2]={atof(v[5]),atof(v[6])};int D[3]={atoi(v[7]),atoi(v[8]),atoi(v[9])},TR=atoi(v[10]),blk=c>11?atoi(v[11]):2; // blk 2: every dark line of the point together, only if all they would light is dark (keepbox.c); 1: each line by itself

u64 z=sd*0x9E3779B97F4A7C15ULL+77;for(int i=0;i<4;i++)for(int j=0;j<2;j++){z+=0x9E3779B97F4A7C15ULL;u64 x=z;x=(x^x>>30)*0xBF58476D1CE4E5B9ULL;x=(x^x>>27)*0x94D049BB133111EBULL;x^=x>>31;if(j)s1[i]=x;else s0[i]=x;}for(int i=0;i<50;i++)rv();
int o[100][3],W=0,m=n2>100?0:sqrt(n2)+.01;for(int x=-m;x<=m;x++)for(int y=-m;y<=m;y++)for(int q=-m;q<=m;q++)if(x*x+y*y+q*q==n2){o[W][0]=x;o[W][1]=y;o[W][2]=q;W++;}if(n2==102){/* the 12 ways (1,1,0) and the 6 ways (1,0,0) twice: sum x^4 = 3 sum x^2 y^2, even in every direction; way W-1-d is the opposite of d */int u[12][3]={{1,1,0},{1,-1,0},{1,0,1},{1,0,-1},{0,1,1},{0,1,-1},{1,0,0},{1,0,0},{0,1,0},{0,1,0},{0,0,1},{0,0,1}};W=24;for(int d=0;d<12;d++)for(int j=0;j<3;j++){o[d][j]=u[d][j];o[23-d][j]=-u[d][j];}}
int half=W/2;double un=sqrt(n2),dn=sqrt(D[0]*D[0]+D[1]*D[1]+D[2]*D[2]);int pair=dn>0;
int*id=malloc(4L*N*N*N),np=0;int(*X)[3]=malloc(12L*N*N*N);for(int q=0;q<N;q++)for(int y=0;y<N;y++)for(int x=0;x<N;x++){int ok=n2==3?!((x^y)&1)&&!((y^q)&1):n2%2==0&&n2<100?!((x+y+q)&1):1;if(ok){id[x+N*(y+N*q)]=np;X[np][0]=x;X[np][1]=y;X[np][2]=q;np++;}}
int(*nb)[W]=malloc(4L*W*np);for(int n=0;n<np;n++)for(int d=0;d<W;d++)nb[n][d]=id[(X[n][0]+o[d][0]+N)%N+N*((X[n][1]+o[d][1]+N)%N+N*((X[n][2]+o[d][2]+N)%N))];
int b[2]={id[0],id[(D[0]+N)%N+N*((D[1]+N)%N+N*((D[2]+N)%N))]};
V(*A)[W]=aligned_alloc(32,32L*W*np),(*B)[W]=aligned_alloc(32,32L*W*np),(*F)[half]=aligned_alloc(32,32L*half*np);
int(*tr)[4]=malloc(16*400000),nt=0;for(int a=0;a<W;a++)for(int q=a+1;q<W;q++)for(int e=a+1;e<W;e++)for(int f=e+1;f<W;f++)if(e!=q&&f!=q&&o[a][0]+o[q][0]==o[e][0]+o[f][0]&&o[a][1]+o[q][1]==o[e][1]+o[f][1]&&o[a][2]+o[q][2]==o[e][2]+o[f][2]){tr[nt][0]=a;tr[nt][1]=q;tr[nt][2]=e;tr[nt][3]=f;nt++;}if(TR>nt)TR=nt;
double rho=c>12&&atof(v[12])>=0?atof(v[12]):.36;int hf=c>13?atoi(v[13]):0; // hf: the lone body lit for hf ticks, its ways not lit by it for hf, flux by phase
for(int d=0;d<half;d++){int sh=1+rv()[0]%(np-1);for(int n=0;n<np;n++){V q=bern(rho);A[n][d]=q;A[(n+sh)%np][W-1-d]=q;}}
long warm=600,BL=T/40;double g[2]={0},g2[2]={0},bl[2]={0},rs=0;long rc=0,nf=0;int nbk=0,M=N/4;double*fx=calloc(M,8),*ph=calloc((long)M*(hf?2*hf:1),8),*cn=calloc(M,8),*ra=calloc(M,8);int*sl=malloc(4L*np);double*ur=malloc(24L*np);int H=N/2+1,*cl=malloc(4L*np);double*cf=calloc(H*H*H,8);int*cc=calloc(H*H*H,4);
for(int n=0;n<np;n++){double r=0,q[3];for(int j=0;j<3;j++){q[j]=X[n][j];q[j]-=N*rint(q[j]/N);r+=q[j]*q[j];}r=sqrt(r);{int w[3];for(int j=0;j<3;j++)w[j]=fabs(q[j])+.5;for(int a=0;a<2;a++)for(int e=0;e<2;e++)if(w[e]<w[e+1]){int y=w[e];w[e]=w[e+1];w[e+1]=y;}cl[n]=w[0]+H*(w[1]+H*w[2]);cc[cl[n]]++;}sl[n]=r<.5||r>=2*M?-1:(int)(r/2);for(int j=0;j<3;j++)ur[3*n+j]=r?q[j]/r:0;if(sl[n]>=0){cn[sl[n]]++;ra[sl[n]]+=r;}}
V*hold=aligned_alloc(32,32L*np);memset(hold,0,32L*np);int NB=atoi(getenv("MANY")),BR=atoi(getenv("BALL")),nin=0,*bs=malloc(4L*np);for(int n=0;n<np;n++){double r=0;for(int j=0;j<3;j++){double q=X[n][j];q-=N*rint(q/N);r+=q*q;}if(r<=BR*BR)bs[nin++]=n;}
for(int i=0;i<nin;i++){int q=i+rv()[0]%(nin-i),y=bs[i];bs[i]=bs[q];bs[q]=y;}if(NB>nin)NB=nin;if(NB==1)bs[0]=b[0];
int VAC=atoi(getenv("VAC"));char*isb=calloc(np,1),*mark=calloc(np,1);for(int m=0;m<NB;m++)isb[bs[m]]=1;double hb=0,hr=0,vhs=0;long hc=0;
int*FI=malloc(4L*256*np),*TP=malloc(4L*256*np),*NXa=malloc(4L*256*np),*PVa=malloc(4L*256*np);for(long i=0;i<256L*np;i++)FI[i]=TP[i]=NXa[i]=PVa[i]=-1;
long MM=256L*np*3,nt_=0,*tl=malloc(8L*256*np),*mh=malloc(8*MM),*mu=malloc(8*MM);double*bc=malloc(8L*256*np),*mc=malloc(8*MM);int*bp=malloc(4L*256*np),*rl=malloc(4L*np),*st=malloc(4L*np);for(long n=0;n<256L*np;n++){bc[n]=-1;bp[n]=-1;}
#define U() (((rv()[0]>>11)+.5)/9007199254740992.)
V*dk=aligned_alloc(32,32L*np);
for(long t=0;t<warm+T;t++){
 if(pair&&t>=warm){for(int j=0;j<2;j++){int i=b[j];V me[6]={{0}};V mt[W];for(int d=0;d<W;d++){mt[d]=A[i][d]&A[nb[i][d]][W-1-d];add(me,mt[d]);}double f=0;
   for(int d=0;d<W;d++){double pr=(o[d][0]*D[0]+o[d][1]*D[1]+o[d][2]*D[2])/(dn*(n2==102?sqrt(o[d][0]*o[d][0]+o[d][1]*o[d][1]+o[d][2]*o[d][2]):un));int u=nb[i][d];V ot[6]={{0}};for(int e=0;e<W;e++)add(ot,A[u][e]&A[nb[u][e]][W-1-e]);
    for(int q=0;q<4;q++){u64 x=mt[d][q];while(x){int l=__builtin_ctzll(x);x&=x-1;int k=0;for(int y=0;y<6;y++)k+=(int)((me[y][q]>>l&1)+(ot[y][q]>>l&1))<<y;f+=pr/(k-1);}}}
   bl[j]+=(j?-f:f)/256;}
  if((t-warm)%BL==BL-1){nbk++;for(int j=0;j<2;j++){double x=bl[j]/BL;g[j]+=x;g2[j]+=x*x;bl[j]=0;}}}
 /* /1 offers, settled at once (every lane's meetings walked by their set bits) */
 if(!pair&&t>=50){long nm=0;
  for(int n=0;n<np;n++)for(int d=0;d<half;d++){int u=nb[n][d];V mt=A[n][d]&A[u][W-1-d];for(int w=0;w<4;w++){u64 x=mt[w];while(x){int l=w*64+__builtin_ctzll(x);x&=x-1;int*f=FI+(long)l*np;
   int h1=n;while(f[h1]>=0)h1=f[h1];int h2=u;while(f[h2]>=0)h2=f[h2];if(h1==h2)continue;
   if(!VAC&&!isb[h1]&&!isb[h2])continue; if(isb[h1]&&isb[h2])continue;if(isb[h2]){int z_=h1;h1=h2;h2=z_;}
   long k1=(long)l*np+h1,k2=(long)l*np+h2;double cn_=U();if(cn_>bc[k1]){if(bc[k1]<0)tl[nt_++]=k1;bc[k1]=cn_;bp[k1]=h2;}if(cn_>bc[k2]){if(bc[k2]<0)tl[nt_++]=k2;bc[k2]=cn_;bp[k2]=h1;}
   if(nm<MM){mh[nm]=k1;mu[nm]=k2;mc[nm++]=cn_;}}}}
  for(long i=0;i<nm;i++){long k1=mh[i],k2=mu[i];int l=k1/np,x=k1%np,y=k2%np;if(bp[k1]==y&&bp[k2]==x&&bc[k1]==mc[i]&&bc[k2]==mc[i]){int*f=FI+(long)l*np,*T_=TP+(long)l*np,*NX=NXa+(long)l*np,*PV=PVa+(long)l*np;f[y]=x;NX[y]=T_[x];PV[y]=-1;if(T_[x]>=0)PV[T_[x]]=y;T_[x]=y;bp[k1]=bp[k2]=-2;}}
  for(long i=0;i<nt_;i++){bc[tl[i]]=-1;bp[tl[i]]=-1;}nt_=0;}
 for(int i=0;i<TR;i++){int q=i+rv()[0]%(nt-i);int y[4];memcpy(y,tr[i],16);memcpy(tr[i],tr[q],16);memcpy(tr[q],y,16);}
 for(int n=0;n<np;n++){V*a=B[n];for(int d=0;d<W;d++)a[d]=A[nb[n][W-1-d]][d]&~A[n][W-1-d];
  for(int i=0;i<TR;i++){int*q=tr[i];V x=a[q[0]],y=a[q[1]],e=a[q[2]],f=a[q[3]];V s=((x&y&~e&~f)|(~x&~y&e&f))&rv();a[q[0]]=x^s;a[q[1]]=y^s;a[q[2]]=e^s;a[q[3]]=f^s;}
  for(int d=0;d<half;d++)F[n][d]=~(a[d]|a[W-1-d]);V q=~(V){0};for(int d=0;d<half;d++)q&=F[n][d];dk[n]=q;}
 // both of a line or neither: read off what landed, all at once
 for(int n=0;n<np;n++){V all={0};for(int d=0;d<half;d++){V x=F[n][d]&(B[nb[n][d]][d]|B[nb[n][W-1-d]][W-1-d]);F[n][d]&=~x;all|=x;}if(blk==2)for(int d=0;d<half;d++)F[n][d]&=~all;}
 for(int n=0;n<np;n++)for(int d=0;d<half;d++){B[nb[n][d]][d]|=F[n][d];B[nb[n][W-1-d]][W-1-d]|=F[n][d];}
 /* /2: neutral points: a held one handed back itself, a live one its last held; each point back once */
 if(!pair)for(int l=0;l<256;l++){int w=l>>6;int*f=FI+(long)l*np,*T_=TP+(long)l*np,*NX=NXa+(long)l*np,*PV=PVa+(long)l*np;int nr=0;
  for(int n=0;n<np;n++){if(!(dk[n][w]>>(l&63)&1)||isb[n])continue;int bk=f[n]>=0?n:T_[n];if(bk>=0&&!mark[bk]){mark[bk]=1;rl[nr++]=bk;}}
  for(int i=0;i<nr;i++){int y=rl[i];mark[y]=0;int x=f[y];if(x<0)continue;if(PV[y]>=0)NX[PV[y]]=NX[y];else T_[x]=NX[y];if(NX[y]>=0)PV[NX[y]]=PV[y];f[y]=-1;NX[y]=PV[y]=-1;}}
 {void*x=A;A=B;B=x;}
 for(int l=0;l<256;l++){int w=l>>6;u64 bit=1ULL<<(l&63);int*T_=TP+(long)l*np,*NX=NXa+(long)l*np;int top=0;for(int m=0;m<NB;m++)st[top++]=bs[m];
  while(top){int x=st[--top];for(int d=0;d<W;d++)if(U()<p[0])A[x][d][w]|=bit;for(int y=T_[x];y>=0;y=NX[y])st[top++]=y;}}
 if(t%10==0){double q=0,r=0,vh=0;for(int l=0;l<256;l++){int*f=FI+(long)l*np;for(int n=0;n<np;n++){if(f[n]<0)continue;vh++;int h=n;while(f[h]>=0)h=f[h];if(isb[h]){q++;double z=0;for(int j=0;j<3;j++){double y=X[n][j];y-=N*rint(y/N);z+=y*y;}r+=z;hold[n][l>>6]|=1ULL<<(l&63);}else hold[n][l>>6]&=~(1ULL<<(l&63));}}
  q=q/256+NB;vh=vh/256/np;if(t>=warm){hb+=q;hr+=r/256/q;hc++;vhs+=vh;}long y=t;while(y>=10&&y%10==0)y/=10;if(y==1||y==2||y==5)fprintf(stderr,"%ld:%.1f/%.3f ",t,q,vh);}
 if(hf&&t>=warm){double*f=ph+(long)M*((t-warm)%(2*hf));for(int n=0;n<np;n++)if(sl[n]>=0){double q=0;for(int d=0;d<W;d++)q+=(o[d][0]*ur[3*n]+o[d][1]*ur[3*n+1]+o[d][2]*ur[3*n+2])*pc(A[n][d]);f[sl[n]]+=q;}}
 if(t>=warm&&t%10==0){long q=0;for(int n=0;n<np;n++)for(int d=0;d<W;d++)q+=pc(A[n][d]);rs+=q/(double)W/np/256;rc++;
  if(!pair){nf++;for(int n=0;n<np;n++){double f=0;for(int d=0;d<W;d++)f+=(o[d][0]*ur[3*n]+o[d][1]*ur[3*n+1]+o[d][2]*ur[3*n+2])*pc(A[n][d]);cf[cl[n]]+=f;if(sl[n]>=0)fx[sl[n]]+=f;}}}}
{int Z=N/2;double*hh=calloc(Z,8),*cn2=calloc(Z,8);for(int n=0;n<np;n++){double r=0;for(int j=0;j<3;j++){double q=X[n][j];q-=N*rint(q/N);r+=q*q;}int k=sqrt(r)+.5;if(k>=Z)continue;cn2[k]++;hh[k]+=pc(hold[n])/256.;}
 fprintf(stderr,"\nSHELL");for(int k=0;k<Z;k++)fprintf(stderr," %.3f",cn2[k]?hh[k]/cn2[k]:0);fprintf(stderr,"\n");}
printf("{\"many\":%d,\"VAC\":%d,\"vac_held\":%.4f,\"held\":%.3f,\"r2\":%.3f,\"n2\":%d,\"ways\":%d,\"N\":%d,\"T\":%ld,\"seed\":%ld,\"p\":%g,\"s\":%g,\"d\":[%d,%d,%d],\"blk\":%d,\"trades\":[%d,%d],\"rho\":%.5f",NB,VAC,vhs/hc,hb/hc,hr/hc,n2,W,N,T,sd,p[0],p[1],D[0],D[1],D[2],blk,TR,nt,rs/rc);
if(pair){printf(",\"folds\":[");for(int j=0;j<2;j++){double q=g[j]/nbk;printf("%s%.7f,%.7f",j?",":"",q,sqrt(fmax(0,g2[j]/nbk-q*q)/(nbk-1)));}printf("]");}
else{double vol=(double)np/N/N/N;printf(",\"F\":[");for(int q=1;q<M;q++){double r=ra[q]/cn[q];printf("%s[%.2f,%.4f]",q>1?",":"",r,fx[q]/cn[q]/256/nf*4*M_PI*r*r*vol/(1-4/3.*M_PI*r*r*r/N/N/N));}printf("],\"net\":[");int k=0;for(int i=1;i<H*H*H;i++){int x=i%H,y=i/H%H,q=i/H/H;if(cc[i]&&x*x+y*y+q*q<=(H-1)*(H-1))printf("%s[%d,%d,%d,%d,%.7f]",k++?",":"",x,y,q,cc[i],cf[i]/cc[i]/256/nf);}printf("]");}
if(hf){double vol=(double)np/N/N/N;printf(",\"half\":%d,\"ph\":[",hf);for(int q=1;q<M;q++){double r=ra[q]/cn[q];printf("%s[",q>1?",":"");for(int i=0;i<2*hf;i++)printf("%s%.3f",i?",":"",ph[(long)M*i+q]/cn[q]/256/(T/(2*hf))*4*M_PI*r*r*vol);printf("]");}printf("]");}printf("}\n");}

// PULL ON SPANNING TEST BODIES: spans-many.c (use EDGE 1 LIT 1 BACK 3, the hub reading) with NK test bodies at each of the distances RT="a,b,c", brightness s, SPANNING BY THE
// SAME RULES as the bodies pulling them (the earlier spans-pull.c probes were single points holding nothing). Pull: every meeting on an edge from a point a test body holds to one it
// does not, weighted as spans-pull.c weighs its one point's (heading toward the middle / (meetings there - 1)); also the old one-point reading and what each test body holds.
// spans.c with MANY such bodies drawn in a ball of radius BALL, each folding in one point a tick, no point held twice
// keepways.c with a BODY THAT SPANS WHAT IT HAS FOLDED IN. EDGE 0: folds over its own point's edges, 1: over every edge it holds. LIT 0: lights its own point's ways (Source.emits as it stands), 1: every way it holds, 2: as many as one point would, spread over all it holds. Folds between vacuum points are left out
// keepbox.c for any ways: n2 = length squared of a way (3: 8, 2: 12, 5: 24, 14: 48), all of one length. The version that held up on 8: the turn trades two lit ways for two dark ones with the same
// sum; creation lights the neighbours' rays along every line dark at the point, see blk; a body lights its own rays, its point creates as any other. 256 worlds, box closed on itself, no net heading at the start, no hubs.
// args: n2 N T seed p s dx dy dz trades(a tick, drawn anew, each taken on an even coin). dx dy dz = 0: lone body, flux through shells. Pull: the one fold a tick of a body's own point, toward the other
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
int EDGE=atoi(getenv("EDGE")),LIT=atoi(getenv("LIT")),BACK=atoi(getenv("BACK"));enum{HM=2000};V*hold=aligned_alloc(32,32L*np);memset(hold,0,32L*np);int NB=atoi(getenv("MANY")),BR=atoi(getenv("BALL")),nin=0,*bs=malloc(4L*np);for(int n=0;n<np;n++){double r=0;for(int j=0;j<3;j++){double q=X[n][j];q-=N*rint(q/N);r+=q*q;}if(r<=BR*BR)bs[nin++]=n;}
for(int i=0;i<nin;i++){int q=i+rv()[0]%(nin-i),y=bs[i];bs[i]=bs[q];bs[q]=y;}if(NB>nin)NB=nin;if(NB==1)bs[0]=b[0];
enum{NR=3,NK=16};int Rt[NR],NT=NR*NK;sscanf(getenv("RT"),"%d,%d,%d",Rt,Rt+1,Rt+2);double td[NR*NK][3];
for(int k=0;k<NT;k++){double u[3],q;do{q=0;for(int j=0;j<3;j++){u[j]=2*((rv()[0]>>11)/9007199254740992.)-1;q+=u[j]*u[j];}}while(q>1||q<.01);q=sqrt(q);int w[3];double r=0;for(int j=0;j<3;j++){w[j]=rint(Rt[k/NK]*u[j]/q);r+=w[j]*w[j];}r=sqrt(r);for(int j=0;j<3;j++)td[k][j]=-w[j]/r;bs[NB+k]=id[(w[0]+N)%N+N*((w[1]+N)%N+N*((w[2]+N)%N))];}
int NB0=NB;NB=NB0+NT;short*OW=malloc(2L*256*np);for(long i=0;i<256L*np;i++)OW[i]=-1;double tg[NR*NK]={0},tg1[NR*NK]={0},th[NR*NK]={0};long tc=0;
int(*HS)[256][HM+1]=malloc(4L*256*(HM+1)*NB),(*HN)[256]=malloc(4L*256*NB);for(int m=0;m<NB;m++){for(int l=0;l<256;l++){HS[m][l][0]=bs[m];HN[m][l]=1;OW[(long)l*np+bs[m]]=m;}hold[bs[m]]=~(V){0};}double hb=0,hr=0;long hc=0;
#define U() (((rv()[0]>>11)+.5)/9007199254740992.)
V*dk=aligned_alloc(32,32L*np);
for(long t=0;t<warm+T;t++){
 if(pair&&t>=warm){for(int j=0;j<2;j++){int i=b[j];V me[6]={{0}};V mt[W];for(int d=0;d<W;d++){mt[d]=A[i][d]&A[nb[i][d]][W-1-d];add(me,mt[d]);}double f=0;
   for(int d=0;d<W;d++){double pr=(o[d][0]*D[0]+o[d][1]*D[1]+o[d][2]*D[2])/(dn*(n2==102?sqrt(o[d][0]*o[d][0]+o[d][1]*o[d][1]+o[d][2]*o[d][2]):un));int u=nb[i][d];V ot[6]={{0}};for(int e=0;e<W;e++)add(ot,A[u][e]&A[nb[u][e]][W-1-e]);
    for(int q=0;q<4;q++){u64 x=mt[d][q];while(x){int l=__builtin_ctzll(x);x&=x-1;int k=0;for(int y=0;y<6;y++)k+=(int)((me[y][q]>>l&1)+(ot[y][q]>>l&1))<<y;f+=pr/(k-1);}}}
   bl[j]+=(j?-f:f)/256;}
  if((t-warm)%BL==BL-1){nbk++;for(int j=0;j<2;j++){double x=bl[j]/BL;g[j]+=x;g2[j]+=x*x;bl[j]=0;}}}
 if(t>=warm){tc++;for(int k=0;k<NT;k++){int m=NB0+k;for(int l=0;l<256;l++){int w=l>>6,sh=l&63;int(*hs)[HM+1]=HS[m],*hn=HN[m];th[k]+=hn[l];
  for(int ii=0;ii<hn[l];ii++){int i=hs[l][ii];for(int d=0;d<W;d++){int u=nb[i][d];if(OW[(long)l*np+u]==m)continue;if(!(A[i][d][w]>>sh&1)||!(A[u][W-1-d][w]>>sh&1))continue;
   int c=0;for(int e=0;e<W;e++){c+=(A[i][e][w]>>sh&1)&(A[nb[i][e]][W-1-e][w]>>sh&1);c+=(A[u][e][w]>>sh&1)&(A[nb[u][e]][W-1-e][w]>>sh&1);}
   double pr=(o[d][0]*td[k][0]+o[d][1]*td[k][1]+o[d][2]*td[k][2])/sqrt(o[d][0]*o[d][0]+o[d][1]*o[d][1]+o[d][2]*o[d][2]);tg[k]+=pr/(c-1);if(ii==0)tg1[k]+=pr/(c-1);}}}}}
 /* /1: the body folds in one point a tick, where a ray of its meets one across an edge to a point it does not hold yet: the meeting with the highest coin, if that point's own highest is the same one */
 if(!pair&&t>=50)for(int m0=0,ms=rv()[0]%NB;m0<NB;m0++)for(int l=0;l<256;l++){int(*hs)[HM+1]=HS[(m0+ms)%NB],*hn=HN[(m0+ms)%NB];int w=l>>6;u64 bit=1ULL<<(l&63);int n_=EDGE?hn[l]:1,k=0,pick=-1;
  for(int i=0;i<n_;i++){int n=hs[l][i];for(int d=0;d<W;d++){int u=nb[n][d];if(hold[u][w]&bit||!(A[n][d][w]&bit)||!(A[u][W-1-d][w]&bit))continue;k++;if(U()*k<1)pick=u;}}
  if(pick<0||hn[l]>=HM)continue;int kb=0;for(int d=0;d<W;d++)if(A[pick][d][w]&bit&&A[nb[pick][d]][W-1-d][w]&bit)kb++;
  if(U()<pow(pow(U(),1./k),kb-1)){hold[pick][w]|=bit;hs[l][hn[l]++]=pick;OW[(long)l*np+pick]=(m0+ms)%NB;}}
 for(int i=0;i<TR;i++){int q=i+rv()[0]%(nt-i);int y[4];memcpy(y,tr[i],16);memcpy(tr[i],tr[q],16);memcpy(tr[q],y,16);}
 for(int n=0;n<np;n++){V*a=B[n];for(int d=0;d<W;d++)a[d]=A[nb[n][W-1-d]][d]&~A[n][W-1-d];
  for(int i=0;i<TR;i++){int*q=tr[i];V x=a[q[0]],y=a[q[1]],e=a[q[2]],f=a[q[3]];V s=((x&y&~e&~f)|(~x&~y&e&f))&rv();a[q[0]]=x^s;a[q[1]]=y^s;a[q[2]]=e^s;a[q[3]]=f^s;}
  for(int d=0;d<half;d++)F[n][d]=~(a[d]|a[W-1-d]);V q=~(V){0};for(int d=0;d<half;d++)q&=F[n][d];dk[n]=q;}
 // both of a line or neither: read off what landed, all at once
 for(int n=0;n<np;n++){V all={0};for(int d=0;d<half;d++){V x=F[n][d]&(B[nb[n][d]][d]|B[nb[n][W-1-d]][W-1-d]);F[n][d]&=~x;all|=x;}if(blk==2)for(int d=0;d<half;d++)F[n][d]&=~all;}
 for(int n=0;n<np;n++)for(int d=0;d<half;d++){B[nb[n][d]][d]|=F[n][d];B[nb[n][W-1-d]][W-1-d]|=F[n][d];}
 /* /2: a point held is handed back where it creates (BACK 1: any line of it; 2: only where every line of it creates; 3: where it is neutral, no ray landed on it, as /2 has it) */
 if(!pair)for(int m=0;m<NB;m++)for(int l=0;l<256;l++){int(*hs)[HM+1]=HS[m],*hn=HN[m];int w=l>>6;u64 bit=1ULL<<(l&63);for(int i=1;i<hn[l];i++){int n=hs[l][i],k=0;for(int d=0;d<half;d++)if(F[n][d][w]&bit)k++;if(BACK==1?k>0:BACK==2?k==half:(int)(dk[n][w]>>(l&63)&1)){hold[n][w]&=~bit;OW[(long)l*np+n]=-1;hs[l][i--]=hs[l][--hn[l]];}}}
 {void*x=A;A=B;B=x;}
 for(int m=0;m<NB;m++){int(*hs)[HM+1]=HS[m],*hn=HN[m];if(LIT==0)for(int d=0;d<W;d++)A[bs[m]][d]|=bern(p[0]);
 else for(int l=0;l<256;l++){int w=l>>6;u64 bit=1ULL<<(l&63);if(LIT==1){double pb=m<NB0?p[0]:p[1];for(int i=0;i<hn[l];i++)for(int d=0;d<W;d++)if(U()<pb)A[hs[l][i]][d][w]|=bit;}else for(int d=0;d<W;d++)if(U()<p[0])A[hs[l][(int)(U()*hn[l])]][d][w]|=bit;}}
 {double q=0,r=0;for(int m=0;m<NB0;m++)for(int l=0;l<256;l++){int(*hs)[HM+1]=HS[m],*hn=HN[m];q+=hn[l];for(int i=0;i<hn[l];i++){double z=0;for(int j=0;j<3;j++){double y=X[hs[l][i]][j];y-=N*rint(y/N);z+=y*y;}r+=z;}}if(t>=warm){hb+=q/256;hr+=r/q;hc++;}long y=t;while(y>=10&&y%10==0)y/=10;if(y==1||y==2||y==5)fprintf(stderr,"%ld:%.2f ",t,q/256);}
 if(hf&&t>=warm){double*f=ph+(long)M*((t-warm)%(2*hf));for(int n=0;n<np;n++)if(sl[n]>=0){double q=0;for(int d=0;d<W;d++)q+=(o[d][0]*ur[3*n]+o[d][1]*ur[3*n+1]+o[d][2]*ur[3*n+2])*pc(A[n][d]);f[sl[n]]+=q;}}
 if(t>=warm&&t%10==0){long q=0;for(int n=0;n<np;n++)for(int d=0;d<W;d++)q+=pc(A[n][d]);rs+=q/(double)W/np/256;rc++;
  if(!pair){nf++;for(int n=0;n<np;n++){double f=0;for(int d=0;d<W;d++)f+=(o[d][0]*ur[3*n]+o[d][1]*ur[3*n+1]+o[d][2]*ur[3*n+2])*pc(A[n][d]);cf[cl[n]]+=f;if(sl[n]>=0)fx[sl[n]]+=f;}}}}
{int Z=N/2;double*hh=calloc(Z,8),*cn2=calloc(Z,8);for(int n=0;n<np;n++){double r=0;for(int j=0;j<3;j++){double q=X[n][j];q-=N*rint(q/N);r+=q*q;}int k=sqrt(r)+.5;if(k>=Z)continue;cn2[k]++;hh[k]+=pc(hold[n])/256.;}
 fprintf(stderr,"\nSHELL");for(int k=0;k<Z;k++)fprintf(stderr," %.3f",cn2[k]?hh[k]/cn2[k]:0);fprintf(stderr,"\n");}
for(int k=0;k<NT;k++)printf("%d %.7f %.7f %.3f\n",Rt[k/NK],tg[k]/256/tc,tg1[k]/256/tc,th[k]/256/tc);return 0;
printf("{\"many\":%d,\"EDGE\":%d,\"LIT\":%d,\"BACK\":%d,\"held\":%.3f,\"r2\":%.3f,\"n2\":%d,\"ways\":%d,\"N\":%d,\"T\":%ld,\"seed\":%ld,\"p\":%g,\"s\":%g,\"d\":[%d,%d,%d],\"blk\":%d,\"trades\":[%d,%d],\"rho\":%.5f",NB,EDGE,LIT,BACK,hb/hc,hr/hc,n2,W,N,T,sd,p[0],p[1],D[0],D[1],D[2],blk,TR,nt,rs/rc);
if(pair){printf(",\"folds\":[");for(int j=0;j<2;j++){double q=g[j]/nbk;printf("%s%.7f,%.7f",j?",":"",q,sqrt(fmax(0,g2[j]/nbk-q*q)/(nbk-1)));}printf("]");}
else{double vol=(double)np/N/N/N;printf(",\"F\":[");for(int q=1;q<M;q++){double r=ra[q]/cn[q];printf("%s[%.2f,%.4f]",q>1?",":"",r,fx[q]/cn[q]/256/nf*4*M_PI*r*r*vol/(1-4/3.*M_PI*r*r*r/N/N/N));}printf("],\"net\":[");int k=0;for(int i=1;i<H*H*H;i++){int x=i%H,y=i/H%H,q=i/H/H;if(cc[i]&&x*x+y*y+q*q<=(H-1)*(H-1))printf("%s[%d,%d,%d,%d,%.7f]",k++?",":"",x,y,q,cc[i],cf[i]/cc[i]/256/nf);}printf("]");}
if(hf){double vol=(double)np/N/N/N;printf(",\"half\":%d,\"ph\":[",hf);for(int q=1;q<M;q++){double r=ra[q]/cn[q];printf("%s[",q>1?",":"");for(int i=0;i<2*hf;i++)printf("%s%.3f",i?",":"",ph[(long)M*i+q]/cn[q]/256/(T/(2*hf))*4*M_PI*r*r*vol);printf("]");}printf("]");}printf("}\n");}

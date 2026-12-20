// PULL on test bodies (brightness s) at 6, 9, 12 from a ball of MANY bodies, toward it, folds a tick; open space, every pulse variant (GATE PM blk)
// around-pulse.c with MANY bodies in a ball of radius BALL, each lighting its own rays
// keeppulse.c with what stands round one body written out by distance: rays a way, folds a line, lines created, mean of two ticks
// keepways.c with the vacuum's PULSE: creation asks the point as the tick OPENED as well, so a lit tick is followed by a dark one. Made from keepways.c; started from the perfect pulse (every way lit). Same args;
// out: swing = |mean density of a tick less the next| by tick, 1 = perfect pulse, 0 = settled, for the box and for the 1000 places nearest the body (body at p)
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
int o[100][3],W=0,m=n2>1000?sqrt(n2-999)+.01:n2>100?0:sqrt(n2)+.01;for(int x=-m;x<=m;x++)for(int y=-m;y<=m;y++)for(int q=-m;q<=m;q++)if(n2>1000?(x*x+y*y+q*q==n2-1000||x*x+y*y+q*q==n2-999):x*x+y*y+q*q==n2){o[W][0]=x;o[W][1]=y;o[W][2]=q;W++;}if(n2==102){/* the 12 ways (1,1,0) and the 6 ways (1,0,0) twice: sum x^4 = 3 sum x^2 y^2, even in every direction; way W-1-d is the opposite of d */int u[12][3]={{1,1,0},{1,-1,0},{1,0,1},{1,0,-1},{0,1,1},{0,1,-1},{1,0,0},{1,0,0},{0,1,0},{0,1,0},{0,0,1},{0,0,1}};W=24;for(int d=0;d<12;d++)for(int j=0;j<3;j++){o[d][j]=u[d][j];o[23-d][j]=-u[d][j];}}
double*ex=0;long xn=0;int half=W/2;double VEL=getenv("VEL")?atof(getenv("VEL")):0;int SW=getenv("SW")?atoi(getenv("SW")):0; /* VEL: body 1 steps by dx dy dz that share of the ticks, evenly, and sends nothing on a tick it steps (Source.spare); SW 1: it trades places with the point ahead */
int G=getenv("GATE")?atoi(getenv("GATE")):0,PM=getenv("PM")?atoi(getenv("PM")):0; /* GATE, creation asks: 0 the line, opened and landed; 1 the line, opened; 2 the line landed, the whole point opened; 3 the whole point, opened; 4 the whole point, both; 5 the line opened, the whole point landed. PM 1: opposite rays landing on one point meet too */
double un=sqrt(n2),dn=sqrt(D[0]*D[0]+D[1]*D[1]+D[2]*D[2]);int pair=dn>0;
int*id=malloc(4L*N*N*N),np=0;int(*X)[3]=malloc(12L*N*N*N);for(int q=0;q<N;q++)for(int y=0;y<N;y++)for(int x=0;x<N;x++){int ok=n2==3?!((x^y)&1)&&!((y^q)&1):n2%2==0&&n2<100?!((x+y+q)&1):1;if(ok){id[x+N*(y+N*q)]=np;X[np][0]=x;X[np][1]=y;X[np][2]=q;np++;}}
int(*nb)[W]=malloc(4L*W*np);for(int n=0;n<np;n++)for(int d=0;d<W;d++)nb[n][d]=id[(X[n][0]+o[d][0]+N)%N+N*((X[n][1]+o[d][1]+N)%N+N*((X[n][2]+o[d][2]+N)%N))];
int b[2]={id[0],id[(D[0]+N)%N+N*((D[1]+N)%N+N*((D[2]+N)%N))]};
V(*A)[W]=aligned_alloc(32,32L*W*np),(*B)[W]=aligned_alloc(32,32L*W*np),(*F)[half]=aligned_alloc(32,32L*half*np);
int(*tr)[4]=malloc(16*400000),nt=0;for(int a=0;a<W;a++)for(int q=a+1;q<W;q++)for(int e=a+1;e<W;e++)for(int f=e+1;f<W;f++)if(e!=q&&f!=q&&o[a][0]+o[q][0]==o[e][0]+o[f][0]&&o[a][1]+o[q][1]==o[e][1]+o[f][1]&&o[a][2]+o[q][2]==o[e][2]+o[f][2]){tr[nt][0]=a;tr[nt][1]=q;tr[nt][2]=e;tr[nt][3]=f;nt++;}if(TR>nt)TR=nt;
double rho=c>12&&atof(v[12])>=0?atof(v[12]):.36;int hf=c>13?atoi(v[13]):0; // hf: the lone body lit for hf ticks, its ways not lit by it for hf, flux by phase
for(int d=0;d<half;d++){int sh=1+rv()[0]%(np-1);for(int n=0;n<np;n++){(void)sh;A[n][d]=~(V){0};A[n][W-1-d]=~(V){0};}}
long warm=getenv("WARM")?atol(getenv("WARM")):0,BL=T/40;double g[2]={0},g2[2]={0},bl[2]={0},rs=0;long rc=0,nf=0;int nbk=0,M=N/4;double*fx=calloc(M,8),*ph=calloc((long)M*(hf?2*hf:1),8),*cn=calloc(M,8),*ra=calloc(M,8);int*sl=malloc(4L*np);double*ur=malloc(24L*np);int H=N/2+1,*cl=malloc(4L*np);double*cf=calloc(H*H*H,8);int*cc=calloc(H*H*H,4);
for(int n=0;n<np;n++){double r=0,q[3];for(int j=0;j<3;j++){q[j]=X[n][j];q[j]-=N*rint(q[j]/N);r+=q[j]*q[j];}r=sqrt(r);{int w[3];for(int j=0;j<3;j++)w[j]=fabs(q[j])+.5;for(int a=0;a<2;a++)for(int e=0;e<2;e++)if(w[e]<w[e+1]){int y=w[e];w[e]=w[e+1];w[e+1]=y;}cl[n]=w[0]+H*(w[1]+H*w[2]);cc[cl[n]]++;}sl[n]=r<.5||r>=2*M?-1:(int)(r/2);for(int j=0;j<3;j++)ur[3*n+j]=r?q[j]/r:0;if(sl[n]>=0){cn[sl[n]]++;ra[sl[n]]+=r;}}
int many=atoi(getenv("MANY")),BR=atoi(getenv("BALL")),nin=0;int*bs=malloc(4L*np);for(int n=0;n<np;n++){double r=0;for(int j=0;j<3;j++){double q=X[n][j];q-=N*rint(q/N);r+=q*q;}if(r<=BR*BR)bs[nin++]=n;}
for(int i=0;i<nin;i++){int q=i+rv()[0]%(nin-i),y=bs[i];bs[i]=bs[q];bs[q]=y;}if(many>nin)many=nin; /* MANY bodies, each its own place, drawn in a ball BALL wide */
enum{NR=3,NK=12};int Rt[NR]={6,9,12},tb[NR*NK];double td[NR*NK][3],tg[NR*NK]={0};
for(int k=0;k<NR*NK;k++){double u[3],q;do{q=0;for(int j=0;j<3;j++){u[j]=2*((rv()[0]>>11)/9007199254740992.)-1;q+=u[j]*u[j];}}while(q>1||q<.01);q=sqrt(q);int w[3];double r=0;for(int j=0;j<3;j++){w[j]=rint(Rt[k/NK]*u[j]/q);r+=w[j]*w[j];}r=sqrt(r);for(int j=0;j<3;j++)td[k][j]=-w[j]/r;tb[k]=id[(w[0]+N)%N+N*((w[1]+N)%N+N*((w[2]+N)%N))];}
int*edge=malloc(4L*np),ne=0;for(int n=0;n<np;n++)for(int j=0;j<3;j++)if(X[n][j]==N/2){edge[ne++]=n;break;} /* OPEN: the outer layer is held as the empty pulse has it, lit and dark by turns */
for(long t=0;t<warm+T;t++){
 if(t>=warm)for(int k=0;k<NR*NK;k++){int i=tb[k];V me[6]={{0}},mt[W];for(int d=0;d<W;d++){mt[d]=A[i][d]&A[nb[i][d]][W-1-d];add(me,mt[d]);}
  for(int d=0;d<W;d++){double pr=(o[d][0]*td[k][0]+o[d][1]*td[k][1]+o[d][2]*td[k][2])/sqrt(o[d][0]*o[d][0]+o[d][1]*o[d][1]+o[d][2]*o[d][2]);int u=nb[i][d];V ot[6]={{0}};for(int e=0;e<W;e++)add(ot,A[u][e]&A[nb[u][e]][W-1-e]);
   for(int q=0;q<4;q++){u64 x=mt[d][q];while(x){int l=__builtin_ctzll(x);x&=x-1;int c=0;for(int y=0;y<6;y++)c+=(int)((me[y][q]>>l&1)+(ot[y][q]>>l&1))<<y;tg[k]+=pr/(c-1);}}}}

 if(pair&&t>=warm){for(int j=0;j<2;j++){int i=b[j];V me[6]={{0}};V mt[W];for(int d=0;d<W;d++){mt[d]=A[i][d]&A[nb[i][d]][W-1-d];add(me,mt[d]);}double f=0;
   for(int d=0;d<W;d++){double pr=(o[d][0]*D[0]+o[d][1]*D[1]+o[d][2]*D[2])/(dn*(n2>100?sqrt(o[d][0]*o[d][0]+o[d][1]*o[d][1]+o[d][2]*o[d][2]):un));int u=nb[i][d];V ot[6]={{0}};for(int e=0;e<W;e++)add(ot,A[u][e]&A[nb[u][e]][W-1-e]);
    for(int q=0;q<4;q++){u64 x=mt[d][q];while(x){int l=__builtin_ctzll(x);x&=x-1;int k=0;for(int y=0;y<6;y++)k+=(int)((me[y][q]>>l&1)+(ot[y][q]>>l&1))<<y;f+=pr/(k-1);}}}
   bl[j]+=(j?-f:f)/256;}
  if((t-warm)%BL==BL-1){nbk++;for(int j=0;j<2;j++){double x=bl[j]/BL;g[j]+=x;g2[j]+=x*x;bl[j]=0;}}}
 for(int i=0;i<TR;i++){int q=i+rv()[0]%(nt-i);int y[4];memcpy(y,tr[i],16);memcpy(tr[i],tr[q],16);memcpy(tr[q],y,16);}
 for(int n=0;n<np;n++){V*a=B[n];for(int d=0;d<W;d++)a[d]=A[nb[n][W-1-d]][d]&~A[n][W-1-d];
  for(int i=0;i<TR;i++){int*q=tr[i];V x=a[q[0]],y=a[q[1]],e=a[q[2]],f=a[q[3]];V s=((x&y&~e&~f)|(~x&~y&e&f))&rv();a[q[0]]=x^s;a[q[1]]=y^s;a[q[2]]=e^s;a[q[3]]=f^s;}
  if(PM)for(int d=0;d<half;d++){V x=a[d]&a[W-1-d];a[d]^=x;a[W-1-d]^=x;}
  {V op={0},la={0};for(int d=0;d<W;d++){op|=A[n][d];la|=a[d];}for(int d=0;d<half;d++){V l=a[d]|a[W-1-d],k=A[n][d]|A[n][W-1-d];F[n][d]=~(G==0?l|k:G==1?k:G==2?l|op:G==3?op:G==4?op|la:k|la);}}}
 // both of a line or neither: read off what landed, all at once
 for(int n=0;n<np;n++){V all={0};for(int d=0;d<half;d++){V x=F[n][d]&(B[nb[n][d]][d]|B[nb[n][W-1-d]][W-1-d]);F[n][d]&=~x;all|=x;}if(blk==2)for(int d=0;d<half;d++)F[n][d]&=~all;}
 for(int n=0;n<np;n++)for(int d=0;d<half;d++){B[nb[n][d]][d]|=F[n][d];B[nb[n][W-1-d]][W-1-d]|=F[n][d];}
 {void*x=A;A=B;B=x;}
 int st=0;if(VEL>0&&t>=50){st=floor((t+1)*VEL)>floor(t*VEL);if(st){int*x=X[b[0]],e=id[(x[0]+D[0]+N)%N+N*((x[1]+D[1]+N)%N+N*((x[2]+D[2]+N)%N))];if(SW)for(int d=0;d<W;d++){V y=A[b[0]][d];A[b[0]][d]=A[e][d];A[e][d]=y;}b[0]=e;}}
 for(int i=0;i<ne;i++)for(int d=0;d<W;d++)A[edge[i]][d]=t%2?~(V){0}:(V){0};
 for(int j=0;j<many;j++)for(int d=0;d<W;d++)A[bs[j]][d]|=bern(p[0]);
 for(int k=0;k<NR*NK;k++)for(int d=0;d<W;d++)A[tb[k]][d]|=bern(p[1]);
 if(getenv("FRONT")&&t<240){/* share of a place's ways that are not as the empty pulse has them, along (1,0,0), by distance */static V e;if(t==0)e=~(V){0};e=A[id[N/2+N*(N/2+N*(N/2))]][0];fprintf(stderr,"F %ld",t);for(int R=4;R<=20;R+=4){int n=id[R];long k=0;for(int d=0;d<W;d++)k+=pc(A[n][d]^e);fprintf(stderr," %.5f",k/256./W);}fprintf(stderr,"\n");}
 {long q=0,u=0,nu=0;for(int n=0;n<np;n++){long k=0;for(int d=0;d<W;d++)k+=pc(A[n][d]);q+=k;if(sl[n]>=0&&sl[n]<3){u+=k;nu++;}}static double o1,o2;double r1=q/(256.*W*np),r2=u/(256.*W*nu);long y=t;while(y>=10&&y%10==0)y/=10;if(t&&(y==1||y==2||y==5||t==T-1))fprintf(stderr,"%ld:%.3f/%.3f(%.3f) ",t,fabs(r1-o1),fabs(r2-o2),(r1+o1)/2);o1=r1;o2=r2;}
 if(hf&&t>=warm){double*f=ph+(long)M*((t-warm)%(2*hf));for(int n=0;n<np;n++)if(sl[n]>=0){double q=0;for(int d=0;d<W;d++)q+=(o[d][0]*ur[3*n]+o[d][1]*ur[3*n+1]+o[d][2]*ur[3*n+2])*pc(A[n][d]);f[sl[n]]+=q;}}
 if(t>=warm&&t%10<2){if(!ex)ex=calloc(4*N,8);xn++;for(int n=0;n<np;n++){double r=0;for(int j=0;j<3;j++){double q=X[n][j];q-=N*rint(q/N);r+=q*q;}int k=sqrt(r)+.5;if(k>=N/2)continue;long u=0,f=0,w=0;for(int d=0;d<W;d++){u+=pc(A[n][d]);f+=pc(A[n][d]&A[nb[n][d]][W-1-d]);}for(int d=0;d<half;d++)w+=pc(F[n][d]);ex[4*k]++;ex[4*k+1]+=u/256./W;ex[4*k+2]+=f/256./W;ex[4*k+3]+=w/256./half;}}
 if(t>=warm&&t%10<2){long q=0;for(int n=0;n<np;n++)for(int d=0;d<W;d++)q+=pc(A[n][d]);rs+=q/(double)W/np/256;rc++;
  if(!pair){nf++;for(int n=0;n<np;n++){double f=0;for(int d=0;d<W;d++)f+=(o[d][0]*ur[3*n]+o[d][1]*ur[3*n+1]+o[d][2]*ur[3*n+2])*pc(A[n][d]);cf[cl[n]]+=f;if(sl[n]>=0)fx[sl[n]]+=f;}}}}
for(int k=0;k<NR*NK;k++)printf("%d %.7f\n",Rt[k/NK],tg[k]/256/T);}

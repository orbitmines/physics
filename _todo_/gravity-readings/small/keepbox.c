// 256 worlds at once, bit by bit: 8 ways, one kind of ray, no hubs. Per tick: /1 facing rays meet; /c one step; turn: rays at one point trade ways so that number and net heading stay
// (two lit ways for two dark ones with the same sum, each such trade taken or not on an even coin, the order drawn anew each tick); /2 creation lights the neighbours' rays, all it would light or none
// (gate 0 a point all dark, 1 each line by itself); /S.1 emission. turn 1: any two ways trade (G's exchange), the control.
// The box closes on itself (N even): no border, every place alike, so a lone body feels nothing; started with no net heading in any world. Bodies k steps apart along (1,1,1), held. makes 1: a body's point creates as any other does. p,s <0: no such body. em 0 a body lights its own rays, 1 the neighbour's.
// meets: edges of the body's own point that meet, toward the other less away. folds: the same for the ONE edge it folds on - both ends must draw it, 1/(nA+nB-1). half>0: body 0 on/off, flux by phase
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
typedef uint64_t V __attribute__((vector_size(32)));typedef uint64_t u64;
static V s0,s1;static inline V rv(){V a=s0,b=s1;s0=b;a^=a<<23;s1=a^b^(a>>18)^(b>>5);return s1+b;}
static V bern(double p){V r={0};if(p>=1)return ~r;uint32_t q=p*(1<<20);for(int i=0;i<20;i++){V x=rv();if(q>>i&1)r|=x;else r&=x;}return r;}
static inline int pc(V x){return __builtin_popcountll(x[0])+__builtin_popcountll(x[1])+__builtin_popcountll(x[2])+__builtin_popcountll(x[3]);}
int main(int c,char**v){int turn=atoi(v[1]),gate=atoi(v[2]),em=atoi(v[3]),N=atoi(v[4]),k=atoi(v[5]);double p[2]={atof(v[6]),atof(v[7])};long T=atol(v[8]),sd=atol(v[9]);int half=c>10?atoi(v[10]):0,fl=c>11?atoi(v[11]):0,makes=c>12?atoi(v[12]):0;double tc=c>13?atof(v[13]):.5,st=c>14?atof(v[14]):-1;int dv[3]={c>15?atoi(v[15]):k,c>15?atoi(v[16]):k,c>15?atoi(v[17]):k};double dn=sqrt(dv[0]*dv[0]+dv[1]*dv[1]+dv[2]*dv[2]);if(dn==0)dn=1; // tc: the chance an open trade is taken, st: density started from

u64 z=sd*0x9E3779B97F4A7C15ULL+77;for(int i=0;i<4;i++){for(int j=0;j<2;j++){z+=0x9E3779B97F4A7C15ULL;u64 x=z;x=(x^x>>30)*0xBF58476D1CE4E5B9ULL;x=(x^x>>27)*0x94D049BB133111EBULL;x^=x>>31;if(j)s1[i]=x;else s0[i]=x;}}for(int i=0;i<50;i++)rv();
int o[8][3];for(int d=0;d<8;d++)for(int j=0;j<3;j++)o[d][j]=(d>>j&1)?1:-1;int h=N/2;int*id=malloc(4*N*N*N),np=0,nt=0;int(*X)[3]=malloc(12*N*N*N);
for(int pass=0;pass<2;pass++)for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++)if(!((x^y)&1)&&!((y^z)&1)){if(!pass){id[x+N*(y+N*z)]=nt;X[nt][0]=x;X[nt][1]=y;X[nt][2]=z;nt++;if(!pass)np++;}}
int(*nb)[8]=malloc(32*nt);for(int n=0;n<np;n++)for(int d=0;d<8;d++)nb[n][d]=id[(X[n][0]+o[d][0]+N)%N+N*((X[n][1]+o[d][1]+N)%N+N*((X[n][2]+o[d][2]+N)%N))];
int b[2];for(int j=0;j<2;j++){int x=h-k/2;b[j]=id[(x+j*dv[0]+N)%N+N*((x+j*dv[1]+N)%N+N*((x+j*dv[2]+N)%N))];}
V(*A)[8]=aligned_alloc(32,256L*nt),(*B)[8]=aligned_alloc(32,256L*nt),(*F)[4]=aligned_alloc(32,128L*nt);
// trades: two ways for two others with the same sum: 6 faces' diagonals, 6 pairs of lines
int tr[40][4],ntr=0;for(int a=0;a<8;a++)for(int q=a+1;q<8;q++)for(int e=a+1;e<8;e++)for(int f=e+1;f<8;f++){if(e==q||f==q)continue;int ok=1;for(int j=0;j<3;j++)if(o[a][j]+o[q][j]!=o[e][j]+o[f][j])ok=0;if(ok){tr[ntr][0]=a;tr[ntr][1]=q;tr[ntr][2]=e;tr[ntr][3]=f;ntr++;}}
double rho=turn==1?(gate?.379:.219):(gate?.361:.213),rs=0;long rc=0;if(st>=0)rho=st;for(int d=0;d<4;d++){int sh=1+rv()[0]%(np-1);for(int n=0;n<np;n++){V q=bern(rho);A[n][d]=q;A[(n+sh)%np][7-d]=q;}}
double g[2][2]={{0}},g2[2][2]={{0}},bl[2][2]={{0}};int nbk=0;long warm=1500,BL=T/40;int M=h/2;double*fx=calloc(M*(half?2*half:1),8),*cn=calloc(M,8),*ra=calloc(M,8);int*sl=malloc(4*nt);double(*w)[8]=malloc(64*nt);long nf=0;
int bc=k?0:b[0];double cx=k?h-k/2:h;for(int n=0;n<np;n++){double x=X[n][0]-cx,y=X[n][1]-cx,q=X[n][2]-cx;x-=N*rint(x/N);y-=N*rint(y/N);q-=N*rint(q/N);double r=sqrt(x*x+y*y+q*q);sl[n]=r<.5?-1:(int)(r/2);if(sl[n]>=M)sl[n]=-1;if(sl[n]>=0){cn[sl[n]]++;ra[sl[n]]+=r;for(int d=0;d<8;d++)w[n][d]=(o[d][0]*x+o[d][1]*y+o[d][2]*q)/r;}}
for(long t=0;t<warm+T;t++){
 if(t>=warm&&!fl){for(int j=0;j<2;j++){int i=b[j];V m[8],nn[8][4];V a0={0},a1=a0,a2=a0,a3=a0;
   for(int d=0;d<8;d++){m[d]=A[i][d]&A[nb[i][d]][7-d];V x=m[d],y;y=a0&x;a0^=x;x=y;y=a1&x;a1^=x;x=y;y=a2&x;a2^=x;a3^=y;}
   for(int d=0;d<8;d++){int u=nb[i][d];V c0={0},c1=c0,c2=c0,c3=c0;for(int e=0;e<8;e++){if(u>=np)break;V x=A[u][e]&A[nb[u][e]][7-e],y;y=c0&x;c0^=x;x=y;y=c1&x;c1^=x;x=y;y=c2&x;c2^=x;c3^=y;}nn[d][0]=c0;nn[d][1]=c1;nn[d][2]=c2;nn[d][3]=c3;}
   double s=0,f=0;for(int d=0;d<8;d++){double pr=k?(o[d][0]*dv[0]+o[d][1]*dv[1]+o[d][2]*dv[2])/(dn*sqrt(3)):0;s+=pr*pc(m[d]);for(int q=0;q<4;q++){u64 x=m[d][q];while(x){int l=__builtin_ctzll(x);x&=x-1;
     #define BIT(y) ((int)((y)[q]>>l&1))
     int na=BIT(a0)+2*BIT(a1)+4*BIT(a2)+8*BIT(a3),nc=BIT(nn[d][0])+2*BIT(nn[d][1])+4*BIT(nn[d][2])+8*BIT(nn[d][3]);f+=pr/(na+nc-1);}}}
   bl[j][0]+=(j?-s:s)/256;bl[j][1]+=(j?-f:f)/256;}
  if((t-warm)%BL==BL-1){nbk++;for(int j=0;j<2;j++)for(int q=0;q<2;q++){double x=bl[j][q]/BL;g[j][q]+=x;g2[j][q]+=x*x;bl[j][q]=0;}}}
 int od[40];for(int i=0;i<ntr;i++)od[i]=i;{V r=rv();u64 x=r[0]^r[1]<<1;for(int i=ntr-1;i>0;i--){int q=(x&0xffffffff)%(i+1);x=x*6364136223846793005ULL+1442695040888963407ULL;x^=x>>33;int y=od[i];od[i]=od[q];od[q]=y;}}
 static V rare[1024];static int rk=0;if(tc!=.5){if(t==0)for(int i=0;i<1024;i++)rare[i]=bern(tc);for(int i=0;i<128;i++)rare[rv()[0]&1023]=bern(tc);rk=rv()[1]&1023;}
 for(int n=0;n<np;n++){V a[8];for(int d=0;d<8;d++)a[d]=A[nb[n][7-d]][d]&~A[n][7-d];
  if(turn==2)for(int i=0;i<ntr;i++){int*q=tr[od[i]];V x=a[q[0]],y=a[q[1]],e=a[q[2]],f=a[q[3]];V s=((x&y&~e&~f)|(~x&~y&e&f));s&=tc==.5?rv():rare[(rk+=1+(n&7))&1023];a[q[0]]^=s;a[q[1]]^=s;a[q[2]]^=s;a[q[3]]^=s;}
  else if(turn==1)for(int i=0;i<12;i++){int q=od[i%ntr]%8,e=(q+1+od[(i+5)%ntr]%7)%8;V s=(a[q]^a[e])&rv();a[q]^=s;a[e]^=s;}
  if(!gate){V y=~(a[0]|a[1]|a[2]|a[3]|a[4]|a[5]|a[6]|a[7]);F[n][0]=F[n][1]=F[n][2]=F[n][3]=y;}else for(int d=0;d<4;d++)F[n][d]=~(a[d]|a[7-d]);
  for(int d=0;d<8;d++)B[n][d]=a[d];}
 for(int n=np;n<nt;n++){for(int d=0;d<8;d++)B[n][d]=(V){0};}
 for(int j=0;j<2;j++)if(p[j]>=0&&!makes)for(int d=0;d<4;d++)F[b[j]][d]=(V){0};
 for(int n=0;n<np;n++){V bad={0};for(int d=0;d<8;d++)bad|=B[nb[n][d]][d]&F[n][d<4?d:7-d];for(int d=0;d<4;d++)F[n][d]&=~bad;}
 for(int n=0;n<np;n++)for(int d=0;d<8;d++)B[nb[n][d]][d]|=F[n][d<4?d:7-d];
 {void*x=A;A=B;B=x;}
 for(int j=0;j<2;j++)if(p[j]>0&&(!half||j||((t-warm+1000L*half)/half)%2==0))for(int d=0;d<8;d++)A[em?nb[b[j]][d]:b[j]][d]|=bern(p[j]);
 if(t>200&&t%10==0){long q=0;for(int n=0;n<np;n++)for(int d=0;d<8;d++)q+=pc(A[n][d]);double r=q/8./np/256;rho+=.05*(r-rho);if(t>=warm){rs+=r;rc++;}}
 if(t>=warm&&fl&&(half||t%4==0)){nf++;double*f=fx+(half?M*((t-warm)%(2*half)):0);for(int n=0;n<np;n++)if(sl[n]>=0){double q=0;for(int d=0;d<8;d++)q+=w[n][d]*pc(A[n][d]);f[sl[n]]+=q;}}
}
printf("{\"turn\":%d,\"gate\":%d,\"em\":%d,\"N\":%d,\"k\":%d,\"p\":%g,\"s\":%g,\"T\":%ld,\"seed\":%ld,\"makes\":%d,\"d\":[%d,%d,%d],\"tc\":%g,\"start\":%g,\"rho\":%.5f",turn,gate,em,N,k,p[0],p[1],T,sd,makes,dv[0],dv[1],dv[2],tc,st,rs/rc);
if(!fl)for(int q=0;q<2;q++){printf(",\"%s\":[",q?"folds":"meets");for(int j=0;j<2;j++){double m=g[j][q]/nbk;printf("%s%.7f,%.7f",j?",":"",m,sqrt(fmax(0,g2[j][q]/nbk-m*m)/(nbk-1)));}printf("]");}
else{int H=half?2*half:1;printf(",\"half\":%d,\"r\":[",half);for(int q=1;q<M;q++)printf("%s%.2f",q>1?",":"",ra[q]/cn[q]);printf("],\"F\":[");for(int q=1;q<M;q++){double r=ra[q]/cn[q];printf("%s[",q>1?",":"");for(int i=0;i<H;i++)printf("%s%.4f",i?",":"",fx[i*M+q]/cn[q]/256/((double)nf/H)*M_PI*r*r);printf("]");}printf("]");}
printf("}\n");}

// Exact check of travel.py: the rules of keepways.c (blk 2), a wave of net heading along x put in a settled vacuum of 256 worlds, box closed on itself, no body. Is it still there, and where, t ticks on?
// args: n2 L M(across) T seed rho amp share(of the trades a tick) | out: cos and sin part of the heading and of the density wave, a tick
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
int main(int c,char**v){int n2=atoi(v[1]),L=atoi(v[2]),M=atoi(v[3]),T=atoi(v[4]);long sd=atol(v[5]);double rho=atof(v[6]),amp=atof(v[7]),sh=atof(v[8]);
u64 z=sd*0x9E3779B97F4A7C15ULL+77;for(int i=0;i<4;i++)for(int j=0;j<2;j++){z+=0x9E3779B97F4A7C15ULL;u64 x=z;x=(x^x>>30)*0xBF58476D1CE4E5B9ULL;x=(x^x>>27)*0x94D049BB133111EBULL;x^=x>>31;if(j)s1[i]=x;else s0[i]=x;}for(int i=0;i<50;i++)rv();
int o[200][3],W=0,m=n2>100?0:sqrt(n2)+.01;for(int x=-m;x<=m;x++)for(int y=-m;y<=m;y++)for(int q=-m;q<=m;q++)if(x*x+y*y+q*q==n2){o[W][0]=x;o[W][1]=y;o[W][2]=q;W++;}if(n2==102){/* the 12 ways (1,1,0) and the 6 ways (1,0,0) twice: sum x^4 = 3 sum x^2 y^2, even in every direction; way W-1-d is the opposite of d */int u[12][3]={{1,1,0},{1,-1,0},{1,0,1},{1,0,-1},{0,1,1},{0,1,-1},{1,0,0},{1,0,0},{0,1,0},{0,1,0},{0,0,1},{0,0,1}};W=24;for(int d=0;d<12;d++)for(int j=0;j<3;j++){o[d][j]=u[d][j];o[23-d][j]=-u[d][j];}}
int half=W/2,np=0;int*id=malloc(4L*L*M*M),(*X)[3]=malloc(12L*L*M*M);double un=0;for(int d=0;d<W;d++)un+=o[d][0]*o[d][0]+o[d][1]*o[d][1]+o[d][2]*o[d][2];un=sqrt(un/W);
#define ID(x,y,q) id[((x)+2*L)%L+L*(((y)+2*M)%M+M*(((q)+2*M)%M))]
for(int q=0;q<M;q++)for(int y=0;y<M;y++)for(int x=0;x<L;x++){int ok=n2==3?!((x^y)&1)&&!((y^q)&1):n2%2==0&&n2<100?!((x+y+q)&1):1;if(ok){ID(x,y,q)=np;X[np][0]=x;X[np][1]=y;X[np][2]=q;np++;}}
int(*nb)[W]=malloc(4L*W*np);for(int n=0;n<np;n++)for(int d=0;d<W;d++)nb[n][d]=ID(X[n][0]+o[d][0],X[n][1]+o[d][1],X[n][2]+o[d][2]);
V(*A)[W]=aligned_alloc(32,32L*W*np),(*B)[W]=aligned_alloc(32,32L*W*np),(*F)[half]=aligned_alloc(32,32L*half*np);
int(*tr)[4]=malloc(16*400000),nt=0;for(int a=0;a<W;a++)for(int q=a+1;q<W;q++)for(int e=a+1;e<W;e++)for(int f=e+1;f<W;f++)if(e!=q&&f!=q&&o[a][0]+o[q][0]==o[e][0]+o[f][0]&&o[a][1]+o[q][1]==o[e][1]+o[f][1]&&o[a][2]+o[q][2]==o[e][2]+o[f][2]){tr[nt][0]=a;tr[nt][1]=q;tr[nt][2]=e;tr[nt][3]=f;nt++;}int TR=sh*nt+.5;if(TR<1)TR=1;
for(int n=0;n<np;n++)for(int d=0;d<W;d++)A[n][d]=bern(rho*(1+amp*o[d][0]/un*cos(2*M_PI*X[n][0]/L)));
printf("{\"n2\":%d,\"ways\":%d,\"L\":%d,\"M\":%d,\"seed\":%ld,\"amp\":%g,\"share\":%g,\"w\":[",n2,W,L,M,sd,amp,sh);
for(int t=0;t<=T;t++){double g[2]={0},r[2]={0},all=0;for(int n=0;n<np;n++){double q=0,e=0;for(int d=0;d<W;d++){int k=pc(A[n][d]);q+=k*o[d][0]/un;e+=k;}double h=2*M_PI*X[n][0]/L;g[0]+=q*cos(h);g[1]+=q*sin(h);r[0]+=e*cos(h);r[1]+=e*sin(h);all+=e;}
 double f=2/256./np/W;printf("%s[%.6f,%.6f,%.6f,%.6f,%.5f]",t?",":"",g[0]*f,g[1]*f,r[0]*f,r[1]*f,all*f/2);if(t==T)break;
 for(int i=0;i<TR;i++){int q=i+rv()[0]%(nt-i);int y[4];memcpy(y,tr[i],16);memcpy(tr[i],tr[q],16);memcpy(tr[q],y,16);}
 for(int n=0;n<np;n++){V*a=B[n];for(int d=0;d<W;d++)a[d]=A[nb[n][W-1-d]][d]&~A[n][W-1-d];
  for(int i=0;i<TR;i++){int*q=tr[i];V x=a[q[0]],y=a[q[1]],e=a[q[2]],f=a[q[3]];V s=((x&y&~e&~f)|(~x&~y&e&f))&rv();a[q[0]]=x^s;a[q[1]]=y^s;a[q[2]]=e^s;a[q[3]]=f^s;}
  for(int d=0;d<half;d++)F[n][d]=~(a[d]|a[W-1-d]);}
 // both of a line or neither: read off what landed, all at once
 for(int n=0;n<np;n++){V all={0};for(int d=0;d<half;d++){V x=F[n][d]&(B[nb[n][d]][d]|B[nb[n][W-1-d]][W-1-d]);F[n][d]&=~x;all|=x;}for(int d=0;d<half;d++)F[n][d]&=~all;}
 for(int n=0;n<np;n++)for(int d=0;d<half;d++){B[nb[n][d]][d]|=F[n][d];B[nb[n][W-1-d]][W-1-d]|=F[n][d];}
 {void*x=A;A=B;B=x;}
}printf("]}\n");}

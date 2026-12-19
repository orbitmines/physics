// Exact, 8 ways (BCC8), one kind of ray, a byte a point. Folding is not followed (no hubs). Per tick: /1 facing rays meet; /c one step; turn; /2 creation; /S.1 emission.
// turn: 0 straight | 1 trade, any ways (keeps the number: G's exchange, always taken) | 2 trade that keeps number AND net heading, drawn even among all such
// place: 0 own ray | 1 the neighbour's ray, as /S.1 | gate: 0 the whole point dark | 1 each line (d and opposite) by itself
// block (place 1, a ray already there): 0 lost | 1 a line lights both or neither | 2 all eight or none        pts: opposite rays landing on one point meet
// shuffle 1: every way's rays re-dealt over the points each tick = the rules with no correlation, which is what the derivation solves
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
typedef uint8_t u8;static uint64_t s0;static inline uint32_t rn(){s0^=s0<<13;s0^=s0>>7;s0^=s0<<17;return s0>>32;}static inline double U(){return rn()/4294967296.;}
int main(int c,char**v){int turn=atoi(v[1]),place=atoi(v[2]),gate=atoi(v[3]),block=atoi(v[4]),pts=atoi(v[5]),N=atoi(v[6]),T=atoi(v[7]),warm=atoi(v[8]);double p=atof(v[9]),start=atof(v[10]);int sh=atoi(v[11]);s0=88172645463325252ULL*(2*atoi(v[12])+1);for(int i=0;i<50;i++)rn();
int half=c>13?atoi(v[13]):0; // half>0: body on for half ticks, off for half, arrival read on the way
int o[8][3],L[8];for(int d=0;d<8;d++)for(int k=0;k<3;k++)o[d][k]=(d>>k&1)?1:-1; // opposite of d = 7-d
int C=N*N*N;for(int d=0;d<8;d++)L[d]=o[d][0]+N*(o[d][1]+N*o[d][2]);
static u8 alt[256][256];static int na[256];for(int a=0;a<256;a++)for(int b=0;b<256;b++){if(__builtin_popcount(a)!=__builtin_popcount(b))continue;int q[3]={0};for(int d=0;d<8;d++)for(int k=0;k<3;k++)q[k]+=((a>>d&1)-(b>>d&1))*o[d][k];if(turn==1||(!q[0]&&!q[1]&&!q[2]))alt[a][na[a]++]=b;}
u8*A=calloc(C,1),*B=calloc(C,1),*in=calloc(C,1),*fr=calloc(C,1),*F=calloc(C,1);int*P=malloc(4*C),np=0,*E=malloc(4*C),ne=0,*sl=malloc(4*C);double*W=malloc(24*C);int h=N/2,body=p<0?-1:h+N*(h+N*h); // p<0: no body at all
for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++)if(!((x-y)&1)&&!((y-z)&1)&&!((x-h)&1)){}
for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++)if(!((x^y)&1)&&!((y^z)&1)){int i=x+N*(y+N*z);int e=x<1||y<1||z<1||x>=N-1||y>=N-1||z>=N-1;if(e)E[ne++]=i;else{double X=x-h,Y=y-h,Z=z-h,r=sqrt(X*X+Y*Y+Z*Z);in[i]=1;P[np]=i;sl[np]=r<.5?-1:(int)(r/2);W[3*np]=r?X/r:0;W[3*np+1]=Y/(r?r:1);W[3*np+2]=Z/(r?r:1);np++;}}
int M=h/2;double*f=calloc(M+1,8),*cn=calloc(M+1,8),*ra=calloc(M+1,8);double*ft=half?calloc((M+1)*2*half,8):0;
for(int n=0;n<np;n++){int q=sl[n];if(q>=0&&q<M){cn[q]++;int i=P[n];int x=i%N-h,y=i/N%N-h,z=i/N/N-h;ra[q]+=sqrt(x*x+y*y+z*z);}}
for(int n=0;n<np;n++){u8 b=0;for(int d=0;d<8;d++)if(U()<start)b|=1<<d;A[P[n]]=b;}
double rho=start,rs=0,fires=0,again=0,bl1[8]={0};int bn=0;
double jb[256][3];for(int a=0;a<256;a++){for(int k=0;k<3;k++){jb[a][k]=0;for(int d=0;d<8;d++)if(a>>d&1)jb[a][k]+=o[d][k];}}
for(int t=0;t<warm+T;t++){int on=t>=warm;
 for(int n=0;n<ne;n++){u8 b=0;for(int d=0;d<8;d++)if(U()<rho)b|=1<<d;A[E[n]]=b;}
 // meet and step: what arrives at i along d left i-L[d], unless the ray facing it (opposite, at i) was lit
 #define ARR(i) ({u8 b=0;u8 me=A[i];for(int d=0;d<8;d++)b|=((A[(i)-L[d]]>>d)&1&~(me>>(7-d)))<<d;b;})
 for(int n=0;n<np;n++)B[P[n]]=ARR(P[n]);
 {u8*x=A;A=B;B=x;}
 if(sh)for(int d=0;d<8;d++){u8 m=1<<d;for(int n=np-1;n>0;n--){int k=rn()%(n+1);int i=P[n],j=P[k];u8 a=A[i]&m,b=A[j]&m;A[i]=(A[i]&~m)|b;A[j]=(A[j]&~m)|a;}}
 for(int n=0;n<np;n++){int i=P[n];u8 a=A[i];if(pts){for(int d=0;d<4;d++){u8 m=1<<d|1<<(7-d);if((a&m)==m)a&=~m;}}if(turn&&na[a]>1)a=alt[a][rn()%na[a]];A[i]=a;}
 // creation: read off what landed, all at once
 long nf=0;for(int n=0;n<np;n++){int i=P[n];u8 a=A[i],g=0;if(i!=body){if(!gate){if(!a)g=255;}else for(int d=0;d<4;d++){u8 m=1<<d|1<<(7-d);if(!(a&m))g|=m;}}F[i]=g;if(on&&g){nf++;if(fr[i]==g)again++;}fr[i]=g;}if(on)fires+=nf;
 if(!place){for(int n=0;n<np;n++)A[P[n]]|=F[P[n]];}
 else{memcpy(B,A,C);for(int n=0;n<np;n++){int i=P[n];u8 g=F[i];if(!g)continue;u8 fre=0;for(int d=0;d<8;d++)if(!(A[i+L[d]]>>d&1))fre|=1<<d;
   if(block==2){if((g&fre)!=g)continue;}else if(block==1){for(int d=0;d<4;d++){u8 m=1<<d|1<<(7-d);if((fre&m)!=m)g&=~m;}}
   for(int d=0;d<8;d++)if(g>>d&1)B[i+L[d]]|=1<<d;}u8*x=A;A=B;B=x;}
 int lit=!half||((t-warm+1000*half)/half%2==0);if(p>0&&lit)for(int d=0;d<8;d++)if(U()<p)A[body+L[d]]|=1<<d;
 if(on||t>warm/4){long q=0;for(int n=0;n<np;n++)q+=__builtin_popcount(A[P[n]]);double r=q/8./np;if(on)rs+=r;rho+=.02*(r-rho);}
 if(on){int ph=half?(t-warm)%(2*half):0;for(int n=0;n<np;n++){int q=sl[n];if(q<0||q>=M)continue;double*j=jb[A[P[n]]];double w=j[0]*W[3*n]+j[1]*W[3*n+1]+j[2]*W[3*n+2];f[q]+=w;if(half)ft[q*2*half+ph]+=w;}}}
printf("{\"turn\":%d,\"place\":%d,\"gate\":%d,\"block\":%d,\"pts\":%d,\"N\":%d,\"T\":%d,\"p\":%g,\"start\":%g,\"shuffle\":%d,\"rho\":%.4f,\"again\":%.3f,\"fires\":%.4f,\"F\":[",turn,place,gate,block,pts,N,T,p,start,sh,rs/T,fires?again/fires:0,fires/T/np);
for(int q=1;q<M;q++){double r=ra[q]/cn[q];printf("%s%.3f",q>1?",":"",f[q]/cn[q]/T*M_PI*r*r);}printf("],\"r\":[");for(int q=1;q<M;q++)printf("%s%.2f",q>1?",":"",ra[q]/cn[q]);printf("]");
if(half){printf(",\"half\":%d,\"ft\":[",half);for(int q=1;q<M;q++){double r=ra[q]/cn[q];printf("%s[",q>1?",":"");for(int k=0;k<2*half;k++)printf("%s%.3f",k?",":"",ft[q*2*half+k]/cn[q]/(T/(2*half))*M_PI*r*r);printf("]");}printf("]");}printf("}\n");}

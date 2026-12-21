// THE CONTINUOUS LEVEL OF spans-pull2.c (EDGE 1, LIT 1, BACK 3: the hub reading), derived term by term: each random event of the discrete step replaced by its chance at that place,
// in the same order, correlations dropped (as mean.c is to keepways.c). Rays: mean.c's move, trades and creation. Per body m and point n, H[m][n] = chance n is held by m.
//  pull:  every edge from a point a test body holds to one it does not: chance of a meeting there x E[1/(meetings at both ends - 1)] (mean.c's quadrature) x heading toward the middle
//  /1:    a body takes in AT MOST ONE point a tick: candidates c_u = sum over its held i and ways d into u of H[m][i] A[i][d] A[u][W-1-d] (1 - held by anyone[u]); C = sum c_u;
//         chance of a pick 1 - e^-C, the pick u in proportion to c_u, accepted at K/(K + kb_u - 1), K = C/(1 - e^-C) the mean number of candidates given one, kb_u = 1 + other meetings at u
//         (the discrete code's U < (U^(1/k))^(kb-1), whose mean is k/(k + kb - 1))
//  trades, move, creation: as mean.c
//  /2:    a held point (not the body's own) is handed back at the chance all its lines are dark after the move: prod_d (1 - B[n][d]) (1 - B[n][opp d])
//  light: every way of a held point lit at the body's brightness: B += (1 - B) sum_m H[m][n] p_m
// args: n2 N T(measured, after WARM) p s   env: MANY BALL RT="a,b,c" (16 test bodies a distance, brightness s; leave RT out for none) WARM
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
int W,h,N,np,o[200][3];int*nb;double*A,*B,*F;
#define I(x,y,z) ((((x)%N)+N)%N+N*((((y)%N)+N)%N+N*((((z)%N)+N)%N)))
static const double gx[8]={.0198550717512319,.1016667612931866,.2372337950418355,.4082826787521751,.5917173212478249,.7627662049581645,.8983332387068134,.9801449282487681},gw[8]={.0506142681451880,.1111905172266872,.1568533229389436,.1813418916891810,.1813418916891810,.1568533229389436,.1111905172266872,.0506142681451880};
static double U(){return (rand()+.5)/(RAND_MAX+1.);}
int main(int c,char**v){int n2=atoi(v[1]);N=atoi(v[2]);int T=atoi(v[3]);double p=atof(v[4]),s=atof(v[5]);int warm=getenv("WARM")?atoi(getenv("WARM")):600;
 if(n2==102){int u[12][3]={{1,1,0},{1,-1,0},{1,0,1},{1,0,-1},{0,1,1},{0,1,-1},{1,0,0},{1,0,0},{0,1,0},{0,1,0},{0,0,1},{0,0,1}};W=24;for(int d=0;d<12;d++)for(int j=0;j<3;j++){o[d][j]=u[d][j];o[23-d][j]=-u[d][j];}}
 else return 1;
 h=W/2;np=N*N*N;nb=malloc(4L*np*W);for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++)for(int d=0;d<W;d++)nb[I(x,y,z)*W+d]=I(x+o[d][0],y+o[d][1],z+o[d][2]);
 A=malloc(8L*np*W);B=malloc(8L*np*W);F=malloc(8L*np*h);
 int(*tr)[4]=malloc(16*400000),nt=0;for(int a=0;a<W;a++)for(int q=a+1;q<W;q++)for(int e=a+1;e<W;e++)for(int f=e+1;f<W;f++)if(e!=q&&f!=q&&o[a][0]+o[q][0]==o[e][0]+o[f][0]&&o[a][1]+o[q][1]==o[e][1]+o[f][1]&&o[a][2]+o[q][2]==o[e][2]+o[f][2]){int w[4]={a,q,e,f};memcpy(tr[nt++],w,16);}
 double lo=1e-6,hi=.9;for(int i=0;i<100;i++){double r=(lo+hi)/2,b=r*(1-r),d=(1-b)*(1-b),t=1-d;if(d*(1-t)*pow(1-d*t,h-1)>r-b)lo=r;else hi=r;}
 for(long i=0;i<(long)np*W;i++)A[i]=lo;srand(7);
 int*X=malloc(12L*np);for(int n=0;n<np;n++){X[3*n]=n%N;X[3*n+1]=n/N%N;X[3*n+2]=n/N/N;}
 #define WR(q) ((q)-N*rint((double)(q)/N))
 // bodies: NB in the ball of radius BALL (a fixed shuffle), then the test bodies
 int NB=atoi(getenv("MANY")),BR=atoi(getenv("BALL")),nin=0,*bs=malloc(4L*np);for(int n=0;n<np;n++){double r=0;for(int j=0;j<3;j++){double q=WR(X[3*n+j]);r+=q*q;}if(r<=BR*BR)bs[nin++]=n;}
 for(int i=0;i<nin;i++){int q=i+rand()%(nin-i),y=bs[i];bs[i]=bs[q];bs[q]=y;}if(NB>nin)NB=nin;if(NB==1)bs[0]=0;
 enum{NR=3,NK=16};int Rt[NR]={0},NT=0;double td[NR*NK][3];if(getenv("RT")){sscanf(getenv("RT"),"%d,%d,%d",Rt,Rt+1,Rt+2);NT=NR*NK;
  for(int k=0;k<NT;k++){double u[3],q;do{q=0;for(int j=0;j<3;j++){u[j]=2*U()-1;q+=u[j]*u[j];}}while(q>1||q<.01);q=sqrt(q);int w[3];double r=0;for(int j=0;j<3;j++){w[j]=rint(Rt[k/NK]*u[j]/q);r+=w[j]*w[j];}r=sqrt(r);for(int j=0;j<3;j++)td[k][j]=-w[j]/r;bs[NB+k]=I(w[0],w[1],w[2]);}}
 int NA=NB+NT;double*H=calloc((long)NA*np,8),*Ht=calloc(np,8),*L=calloc(np,8),*cu=malloc(8L*np),*kb=malloc(8L*np),*rate=malloc(8L*NA*np),pm[1000];
 for(int m=0;m<NA;m++){H[(long)m*np+bs[m]]=1;pm[m]=m<NB?p:s;}
 double tg[NR*NK]={0},th[NR*NK]={0},hb=0;long tc=0;
 for(int t=0;t<warm+T;t++){
  for(int n=0;n<np;n++){double q=0;for(int m=0;m<NA;m++)q+=H[(long)m*np+n];Ht[n]=q;}
  // pull on the test bodies, read off A before the tick (as the discrete code)
  if(t>=warm){tc++;for(int k=0;k<NT;k++){int m=NB+k;double*Hm=H+(long)m*np;th[k]+=0;for(int i=0;i<np;i++){if(Hm[i]<1e-7)continue;th[k]+=Hm[i];double mi[100];for(int d=0;d<W;d++)mi[d]=A[i*W+d]*A[nb[i*W+d]*W+W-1-d];
    for(int d=0;d<W;d++){int u=nb[i*W+d];double nh=1-Hm[u];if(nh<1e-9||mi[d]<1e-12)continue;double mu[100];for(int j=0;j<W;j++)mu[j]=A[u*W+j]*A[nb[u*W+j]*W+W-1-j];
     double e=0;for(int g=0;g<8;g++){double q=1;for(int j=0;j<W;j++){if(j!=d)q*=1-mi[j]*(1-gx[g]);if(j!=W-1-d)q*=1-mu[j]*(1-gx[g]);}e+=gw[g]*q;}
     double l=sqrt(o[d][0]*o[d][0]+o[d][1]*o[d][1]+o[d][2]*o[d][2]),pr=(o[d][0]*td[k][0]+o[d][1]*td[k][1]+o[d][2]*td[k][2])/l;tg[k]+=Hm[i]*nh*mi[d]*e*pr;}}}
   double q=0;for(int m=0;m<NB;m++)for(int n=0;n<np;n++)q+=H[(long)m*np+n];hb+=q;}
  // /1
  if(t>=50){for(int n=0;n<np;n++){double q=0;for(int d=0;d<W;d++)q+=A[n*W+d]*A[nb[n*W+d]*W+W-1-d];kb[n]=q;}
   for(int m=0;m<NA;m++){double*Hm=H+(long)m*np,*rt=rate+(long)m*np,C=0;memset(cu,0,8L*np);
    for(int i=0;i<np;i++){if(Hm[i]<1e-9)continue;for(int d=0;d<W;d++){int u=nb[i*W+d];double f=1-Ht[u];if(f<=0)continue;double x=Hm[i]*A[i*W+d]*A[u*W+W-1-d]*f;cu[u]+=x;C+=x;}}
    memset(rt,0,8L*np);if(C<1e-12)continue;double P=1-exp(-C),K=C/P;for(int u=0;u<np;u++)if(cu[u]>0){double ob=kb[u]*(W-1.)/W;rt[u]=P*cu[u]/C*K/(K+ob);}}
   for(int u=0;u<np;u++){double q=0;for(int m=0;m<NA;m++)q+=rate[(long)m*np+u];double room=1-Ht[u];if(q>room&&q>0){double f=room/q;for(int m=0;m<NA;m++)rate[(long)m*np+u]*=f;}}
   for(long i=0;i<(long)NA*np;i++)H[i]+=rate[i];}
  // trades and move (mean.c)
  for(int i=0;i<nt;i++){int q=i+rand()%(nt-i),y[4];memcpy(y,tr[i],16);memcpy(tr[i],tr[q],16);memcpy(tr[q],y,16);}
  for(int n=0;n<np;n++){double*b=B+(long)n*W;for(int d=0;d<W;d++)b[d]=A[nb[n*W+W-1-d]*W+d]*(1-A[n*W+W-1-d]);
   for(int i=0;i<nt;i++){int*w=tr[i];double x=b[w[0]],y=b[w[1]],e=b[w[2]],f=b[w[3]],q=.5*(x*y*(1-e)*(1-f)-(1-x)*(1-y)*e*f);b[w[0]]-=q;b[w[1]]-=q;b[w[2]]+=q;b[w[3]]+=q;}}
  // /2 hand-back where neutral, read before creation (dk of the discrete code)
  for(int n=0;n<np;n++){double q=1;for(int d=0;d<h;d++)q*=(1-B[n*W+d])*(1-B[n*W+W-1-d]);L[n]=q;}
  for(int m=0;m<NA;m++){double*Hm=H+(long)m*np;for(int n=0;n<np;n++)if(n!=bs[m])Hm[n]-=Hm[n]*L[n];}
  // creation (mean.c)
  for(int n=0;n<np;n++){double z[100],g[100],pre[101],suf=1;pre[0]=1;for(int d=0;d<h;d++){double q=(1-B[n*W+d])*(1-B[n*W+W-1-d]),r=(1-B[nb[n*W+d]*W+d])*(1-B[nb[n*W+W-1-d]*W+W-1-d]);z[d]=1-q*(1-r);g[d]=q*r;pre[d+1]=pre[d]*z[d];}for(int d=h-1;d>=0;d--){F[n*h+d]=g[d]*pre[d]*suf;suf*=z[d];}}
  for(int n=0;n<np;n++)for(int d=0;d<h;d++){B[nb[n*W+d]*W+d]+=F[n*h+d];B[nb[n*W+W-1-d]*W+W-1-d]+=F[n*h+d];}
  {double*y=A;A=B;B=y;}
  // light every way of a held point
  for(int n=0;n<np;n++){double q=0;for(int m=0;m<NA;m++)q+=H[(long)m*np+n]*pm[m];if(q>1)q=1;L[n]=q;}
  for(int n=0;n<np;n++)if(L[n]>0)for(int d=0;d<W;d++)A[n*W+d]+=(1-A[n*W+d])*L[n];
  {long y=t;while(y>=10&&y%10==0)y/=10;if(y==1||y==2||y==5){double q=0;for(int m=0;m<NB;m++)for(int n=0;n<np;n++)q+=H[(long)m*np+n];fprintf(stderr,"%d:%.2f ",t,q);}}
 }
 {int Z=N/2;double*hh=calloc(Z,8),*cn=calloc(Z,8);for(int n=0;n<np;n++){double r=0;for(int j=0;j<3;j++){double q=WR(X[3*n+j]);r+=q*q;}int k=sqrt(r)+.5;if(k>=Z)continue;cn[k]++;double q=0;for(int m=0;m<NA;m++)q+=H[(long)m*np+n];hh[k]+=q;}
  fprintf(stderr,"\nSHELL");for(int k=0;k<Z;k++)fprintf(stderr," %.3f",cn[k]?hh[k]/cn[k]:0);fprintf(stderr,"\n");}
 printf("# many %d held %.3f rho0 %.5f\n",NB,tc?hb/tc:0,lo);
 for(int k=0;k<NT;k++)printf("%d %.7f 0 %.3f\n",Rt[k/NK],tg[k]/tc,th[k]/tc);return 0;}

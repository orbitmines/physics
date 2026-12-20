// mean.c, with what stands round one body written out by distance: rays a way, folds a line, creations a line, all less the empty vacuum's, and the heading outward.
// keepways.c (blk 2) with correlations shuffled out, in three dimensions: chances in place of rays, so no noise. wave.c checks it against the exact runs. Box closed on itself, no hubs.
// args: n2 N T p s dx dy dz hop(0: stands; else body 1 steps 1 along x every hop ticks) | pull: the one fold a tick of a body's own point, x y z, as in keepways.c, n2 over 1000: the two shells n2-1000 and n2-999 together (no even/odd places), before each tick; mean over the last quarter
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
int W,h,N,np,o[200][3];double un;int*nb;double*A,*B,*F;
#define I(x,y,z) ((((x)%N)+N)%N+N*((((y)%N)+N)%N+N*((((z)%N)+N)%N)))
static void pull(int i,double*f){static const double gx[8]={.0198550717512319,.1016667612931866,.2372337950418355,.4082826787521751,.5917173212478249,.7627662049581645,.8983332387068134,.9801449282487681},gw[8]={.0506142681451880,.1111905172266872,.1568533229389436,.1813418916891810,.1813418916891810,.1568533229389436,.1111905172266872,.0506142681451880};
 f[0]=f[1]=f[2]=0;double m[200];for(int d=0;d<W;d++)m[d]=A[i*W+d]*A[nb[i*W+d]*W+W-1-d];
 for(int d=0;d<W;d++){int u=nb[i*W+d];double e=0;for(int g=0;g<8;g++){double q=1;for(int j=0;j<W;j++){if(j!=d)q*=1-m[j]*(1-gx[g]);if(j!=W-1-d)q*=1-A[u*W+j]*A[nb[u*W+j]*W+W-1-j]*(1-gx[g]);}e+=gw[g]*q;}
  double l=sqrt(o[d][0]*o[d][0]+o[d][1]*o[d][1]+o[d][2]*o[d][2]);for(int j=0;j<3;j++)f[j]+=m[d]*e*o[d][j]/l;}}
int main(int c,char**v){int n2=atoi(v[1]);N=atoi(v[2]);int T=atoi(v[3]);double p=atof(v[4]),s=atof(v[5]);int D[3]={atoi(v[6]),atoi(v[7]),atoi(v[8])},hop=atoi(v[9]),two=D[0]||D[1]||D[2];
 if(n2==102){int u[12][3]={{1,1,0},{1,-1,0},{1,0,1},{1,0,-1},{0,1,1},{0,1,-1},{1,0,0},{1,0,0},{0,1,0},{0,1,0},{0,0,1},{0,0,1}};W=24;for(int d=0;d<12;d++)for(int j=0;j<3;j++){o[d][j]=u[d][j];o[23-d][j]=-u[d][j];}}
 else{int m=sqrt(n2>1000?n2-999:n2)+.01;for(int x=-m;x<=m;x++)for(int y=-m;y<=m;y++)for(int q=-m;q<=m;q++)if(n2>1000?(x*x+y*y+q*q==n2-1000||x*x+y*y+q*q==n2-999):x*x+y*y+q*q==n2){o[W][0]=x;o[W][1]=y;o[W][2]=q;W++;}}
 h=W/2;np=N*N*N;nb=malloc(4L*np*W);for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++)for(int d=0;d<W;d++)nb[I(x,y,z)*W+d]=I(x+o[d][0],y+o[d][1],z+o[d][2]);
 A=malloc(8L*np*W);B=malloc(8L*np*W);F=malloc(8L*np*h);
 int(*tr)[4]=malloc(16*400000),nt=0;for(int a=0;a<W;a++)for(int q=a+1;q<W;q++)for(int e=a+1;e<W;e++)for(int f=e+1;f<W;f++)if(e!=q&&f!=q&&o[a][0]+o[q][0]==o[e][0]+o[f][0]&&o[a][1]+o[q][1]==o[e][1]+o[f][1]&&o[a][2]+o[q][2]==o[e][2]+o[f][2]){int w[4]={a,q,e,f};memcpy(tr[nt++],w,16);}
 double lo=1e-6,hi=.9;for(int i=0;i<100;i++){double r=(lo+hi)/2,b=r*(1-r),d=(1-b)*(1-b),t=1-d;if(d*(1-t)*pow(1-d*t,h-1)>r-b)lo=r;else hi=r;}
 for(long i=0;i<(long)np*W;i++)A[i]=lo;int x1=0;double m1[3]={0},m2[3]={0};int nm=0;srand(1);
 printf("{\"n2\":%d,\"N\":%d,\"p\":%g,\"s\":%g,\"d\":[%d,%d,%d],\"hop\":%d,\"rho\":%.6f,\"t\":[",n2,N,p,s,D[0],D[1],D[2],hop,lo);
 int win=T/4;if(hop)win-=win%hop;
 for(int t=0;t<T;t++){int b1=I(x1,0,0),b2=I(D[0],D[1],D[2]);double f1[3],f2[3]={0};pull(b1,f1);if(two)pull(b2,f2);if(t>=T-win){nm++;for(int j=0;j<3;j++){m1[j]+=f1[j];m2[j]+=f2[j];}}
  if(!hop&&t<=200)printf("%s%.4e",t?",":"",two?-(f2[0]*D[0]+f2[1]*D[1]+f2[2]*D[2])/sqrt(D[0]*D[0]+D[1]*D[1]+D[2]*D[2]):f1[0]);
  for(int i=0;i<nt;i++){int q=i+rand()%(nt-i),y[4];memcpy(y,tr[i],16);memcpy(tr[i],tr[q],16);memcpy(tr[q],y,16);}
  for(int n=0;n<np;n++){double*b=B+(long)n*W;for(int d=0;d<W;d++)b[d]=A[nb[n*W+W-1-d]*W+d]*(1-A[n*W+W-1-d]);
   for(int i=0;i<nt;i++){int*w=tr[i];double x=b[w[0]],y=b[w[1]],e=b[w[2]],f=b[w[3]],q=.5*(x*y*(1-e)*(1-f)-(1-x)*(1-y)*e*f);b[w[0]]-=q;b[w[1]]-=q;b[w[2]]+=q;b[w[3]]+=q;}}
  for(int n=0;n<np;n++){double z[100],g[100],pre[101],suf=1;pre[0]=1;for(int d=0;d<h;d++){double q=(1-B[n*W+d])*(1-B[n*W+W-1-d]),r=(1-B[nb[n*W+d]*W+d])*(1-B[nb[n*W+W-1-d]*W+W-1-d]);z[d]=1-q*(1-r);g[d]=q*r;pre[d+1]=pre[d]*z[d];}for(int d=h-1;d>=0;d--){F[n*h+d]=g[d]*pre[d]*suf;suf*=z[d];}}
  for(int n=0;n<np;n++)for(int d=0;d<h;d++){B[nb[n*W+d]*W+d]+=F[n*h+d];B[nb[n*W+W-1-d]*W+W-1-d]+=F[n*h+d];}
  if(hop&&t%hop==hop-1)x1++;b1=I(x1,0,0);
  for(int d=0;d<W;d++){B[b1*W+d]+=(1-B[b1*W+d])*p;if(two)B[b2*W+d]+=(1-B[b2*W+d])*s;}
  double*y=A;A=B;B=y;}
 printf("]}\n");int Z=N/2;double*e=calloc(Z*5,8);double m0=lo*lo;double q0=(1-(lo-m0))*(1-(lo-m0)),g0=q0*(1-q0)*pow(1-q0*(1-q0),h-1);
 for(int z=-Z;z<N-Z;z++)for(int y=-Z;y<N-Z;y++)for(int x=-Z;x<N-Z;x++){double r=sqrt(x*x+y*y+z*z);int k=r+.5;if(k>=Z)continue;int i=I(x,y,z);double n=0,f=0,j=0;for(int d=0;d<W;d++){n+=A[i*W+d];f+=A[i*W+d]*A[nb[i*W+d]*W+W-1-d];if(r>0)j+=A[i*W+d]*(o[d][0]*x+o[d][1]*y+o[d][2]*z)/r/sqrt(o[d][0]*o[d][0]+o[d][1]*o[d][1]+o[d][2]*o[d][2]);}
  double cr=0;for(int d=0;d<h;d++)cr+=F[(long)i*h+d];e[k*5]++;e[k*5+1]+=n/W-lo;e[k*5+2]+=f/W-m0;e[k*5+3]+=cr/h-g0;e[k*5+4]+=j;}
 for(int k=0;k<Z;k++)printf("%d %.6e %.6e %.6e %.6e\n",k,e[k*5+1]/e[k*5],e[k*5+2]/e[k*5],e[k*5+3]/e[k*5],e[k*5+4]/e[k*5]);}

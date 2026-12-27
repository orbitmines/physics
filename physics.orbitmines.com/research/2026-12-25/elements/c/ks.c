/* Spherical, spin-polarized Kohn-Sham atom with Slater's exchange (alpha = 2/3, Kohn & Sham 1965; no correlation):
   the field an atom's own cloud makes, from Z alone. Hund's rule inside each open subshell (all up first).
   stdin: Z norb, then norb lines "n l up down". stdout: one line per orbital, then E_total; with DENS=1 the density.
   Numerov on r = e^x for y = P r^(-1/2): y'' = (2 r^2 (V - E) + (l + 1/2)^2) y. */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define NG 6000
#define MO 40
static double x[NG], r[NG], h;
static int Z, no, on[MO], ol[MO]; static double occ[MO][2], eps[MO][2], P[MO][2][NG];
static double V[2][NG], rho[2][NG];
/* outward Numerov to index m; returns node count */
static int outward(const double *g, int m, double *y) {
  y[0] = 1e-20; y[1] = 1e-20 * exp(h * sqrt(fmax(g[0], 0))); int nodes = 0;
  for (int i = 1; i < m; i++) {
    double f0 = 1 - h*h*g[i-1]/12, f1 = 1 - h*h*g[i]/12, f2 = 1 - h*h*g[i+1]/12;
    y[i+1] = ((12 - 10*f1)*y[i] - f0*y[i-1]) / f2;
    if ((y[i+1] < 0) != (y[i] < 0)) nodes++;
    if (fabs(y[i+1]) > 1e200) for (int k = 0; k <= i+1; k++) y[k] *= 1e-200;
  }
  return nodes;
}
static void solve(int l, const double *Vs, int nodes_want, double *E, double *Pout) {
  static double g[NG], y[NG], yi[NG];
  double lo = -0.6*Z*Z - 10, hi = 0;
  for (int it = 0; it < 80; it++) {
    double Em = (lo + hi)/2; for (int i = 0; i < NG; i++) { g[i] = 2*r[i]*r[i]*(Vs[i] - Em) + (l+.5)*(l+.5); if (g[i] > 6/(h*h)) g[i] = 6/(h*h); }
    int n = outward(g, NG-1, y); if (n > nodes_want) hi = Em; else lo = Em;
  }
  double Em = (lo + hi)/2; *E = Em;
  for (int i = 0; i < NG; i++) g[i] = 2*r[i]*r[i]*(Vs[i] - Em) + (l+.5)*(l+.5);
  /* matching point: the outer classical turning point; inward from where the forbidden integral reaches 40 */
  int t = NG/2; for (int i = NG-2; i > 0; i--) if (g[i] < 0) { t = i; break; }
  double kap = 0; int end = NG-1; for (int i = t; i < NG-1; i++) { kap += sqrt(fmax(g[i],0))*h; if (kap > 40) { end = i; break; } }
  if (t < 10) t = 10; if (end < t + 5) end = (t + 5 < NG-1) ? t + 5 : NG-1;
  for (int i = 0; i < NG; i++) { if (g[i] > 6/(h*h)) g[i] = 6/(h*h); }
  outward(g, t+1, y);
  for (int i = 0; i < NG; i++) yi[i] = 0;
  yi[end] = 1e-20; yi[end-1] = 1e-20*exp(h*sqrt(fmax(g[end],0)));
  for (int i = end-1; i > t-1; i--) { double f0 = 1-h*h*g[i+1]/12, f1 = 1-h*h*g[i]/12, f2 = 1-h*h*g[i-1]/12; yi[i-1] = ((12-10*f1)*yi[i] - f0*yi[i+1])/f2;
    if (fabs(yi[i-1]) > 1e200) for (int k = i-1; k <= end; k++) yi[k] *= 1e-200; }
  double s = y[t]/yi[t];
  for (int i = 0; i < NG; i++) { double yy = i <= t ? y[i] : (i <= end ? s*yi[i] : 0); Pout[i] = yy*sqrt(r[i]); }
  double nrm = 0; for (int i = 0; i < NG; i++) nrm += Pout[i]*Pout[i]*r[i]*h;
  nrm = 1/sqrt(nrm); for (int i = 0; i < NG; i++) Pout[i] *= nrm;
}
int main(void) {
  if (scanf("%d %d", &Z, &no) != 2) return 1;
  for (int i = 0; i < no; i++) scanf("%d %d %lf %lf", &on[i], &ol[i], &occ[i][0], &occ[i][1]);
  double xmin = log(1e-6) - log(Z), xmax = log(60.); h = (xmax - xmin)/(NG-1);
  for (int i = 0; i < NG; i++) { x[i] = xmin + i*h; r[i] = exp(x[i]); }
  /* start: Thomas-Fermi-like screened Coulomb */
  for (int s = 0; s < 2; s++) for (int i = 0; i < NG; i++) { double b = .8853*pow(Z,-1./3); double ph = 1/pow(1 + pow(r[i]/b/ 12. * 0 + r[i]/b*.5,1)+0, 1); V[s][i] = -(Z*exp(-r[i]/b*.6) + 1)/r[i]*0 - fmax(Z*ph*ph, 1.)/r[i]; }
  double Eold = 0, Etot = 0, mix = .35; static double Vn[2][NG], VH[NG], q[NG];
  for (int iter = 0; iter < 400; iter++) {
    memset(rho, 0, sizeof rho); double sumeps = 0;
    for (int k = 0; k < no; k++) for (int s = 0; s < 2; s++) {
      if (occ[k][s] <= 0 && occ[k][1-s] <= 0) continue;
      solve(ol[k], V[s], on[k] - ol[k] - 1, &eps[k][s], P[k][s]);
      sumeps += occ[k][s]*eps[k][s];
      for (int i = 0; i < NG; i++) rho[s][i] += occ[k][s]*P[k][s][i]*P[k][s][i]/(4*M_PI*r[i]*r[i]);
    }
    /* Hartree: VH = Q(r)/r + int_r^inf 4 pi r' rho dr' */
    double Q = 0; for (int i = 0; i < NG; i++) { q[i] = 4*M_PI*r[i]*r[i]*(rho[0][i]+rho[1][i])*r[i]*h; }
    static double inner[NG], outer[NG]; double acc = 0; for (int i = 0; i < NG; i++) { acc += q[i]; inner[i] = acc; }
    acc = 0; for (int i = NG-1; i >= 0; i--) { outer[i] = acc; acc += q[i]/r[i]; }
    double EH = 0, Ex = 0, Evx = 0;
    for (int i = 0; i < NG; i++) { VH[i] = inner[i]/r[i] + outer[i]; EH += .5*VH[i]*q[i]; }
    for (int s = 0; s < 2; s++) for (int i = 0; i < NG; i++) { double rs = rho[s][i] > 0 ? rho[s][i] : 0, vx = -pow(6*rs/M_PI, 1./3);
      double w = 4*M_PI*r[i]*r[i]*r[i]*h; Ex += -.75*pow(6/M_PI,1./3)*pow(rs,4./3)*w; Evx += vx*rs*w; Vn[s][i] = -Z/r[i] + VH[i] + vx; }
    Etot = sumeps - EH - Evx + Ex;
    for (int s = 0; s < 2; s++) for (int i = 0; i < NG; i++) V[s][i] = mix*Vn[s][i] + (1-mix)*V[s][i];
    if (iter > 5 && fabs(Etot - Eold) < 1e-9*fabs(Etot) + 1e-10) break;
    Eold = Etot;
  }
  for (int k = 0; k < no; k++) { double rm[2] = {0,0}; for (int s = 0; s < 2; s++) for (int i = 0; i < NG; i++) rm[s] += P[k][s][i]*P[k][s][i]*r[i]*r[i]*h;
    printf("orb %d %d %g %g %.8f %.8f %.6f %.6f\n", on[k], ol[k], occ[k][0], occ[k][1], eps[k][0], eps[k][1], rm[0], rm[1]); }
  printf("E %.10f\n", Etot);
  if (getenv("DENS")) for (int i = 0; i < NG; i += 10) printf("d %.6e %.6e\n", r[i], 4*M_PI*r[i]*r[i]*(rho[0][i]+rho[1][i]));
  return 0;
}

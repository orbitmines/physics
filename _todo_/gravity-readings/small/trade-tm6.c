// The editor's trade model (Gravity 11, th_beat.json 'trade', EVEN24, closed box) replicated in C, 256 worlds in the bits.
// Rays never read the fold state, so rays are bit-parallel; the fold contest (offers where both points stand, coin highest at
// both ends, swallower a random end, unfold on creation) is scalar per world over the set bits.
// args: N T seed bA bB dx dy dz [warm] [BL]   bodies: single points, A at 0, B at D. Output: one JSON line per block.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
typedef uint64_t u64; typedef uint32_t u32;
typedef u64 V __attribute__((vector_size(32)));
#define NW 256
static V s0, s1;
static inline V rv(void) { V a = s0, b = s1; s0 = b; a ^= a << 23; s1 = a ^ b ^ (a >> 18) ^ (b >> 5); return s1 + b; }
static u64 sx = 88172645463325252ULL; static inline u64 r64(void) { sx ^= sx << 13; sx ^= sx >> 7; sx ^= sx << 17; return sx; }
static V bern(double p) { V r = {0}; if (p >= 1) return ~r; if (p <= 0) return r; uint32_t q = p * (1 << 20); for (int i = 0; i < 20; i++) { V x = rv(); if (q >> i & 1) r |= x; else r &= x; } return r; }
static inline int pc(V x) { return __builtin_popcountll(x[0]) + __builtin_popcountll(x[1]) + __builtin_popcountll(x[2]) + __builtin_popcountll(x[3]); }
static inline int bit(V x, int w) { return (x[w >> 6] >> (w & 63)) & 1; }
static inline u64 mix(u64 x) { x += 0x9E3779B97F4A7C15ULL; x = (x ^ x >> 30) * 0xBF58476D1CE4E5B9ULL; x = (x ^ x >> 27) * 0x94D049BB133111EBULL; return x ^ x >> 31; }
#define W 24
#define IX(w,n) ((long)(n) * NW + (w))
int N, P, o[W][3], nb[1][1];
int *NB; // NB[n*W+d]
int main(int c, char **v) {
  N = atoi(v[1]); long T = atol(v[2]); long sd = atol(v[3]); double bA = atof(v[4]), bB = atof(v[5]); int D[3] = {atoi(v[6]), atoi(v[7]), atoi(v[8])};
  long warm = c > 9 ? atol(v[9]) : 300, BL = c > 10 ? atol(v[10]) : 500;
  u64 z = sd * 0x9E3779B97F4A7C15ULL + 77; for (int i = 0; i < 4; i++) { s0[i] = mix(z + 2 * i); s1[i] = mix(z + 2 * i + 1); } sx = mix(z + 99) | 1; for (int i = 0; i < 50; i++) rv();
  int u[12][3] = {{1,1,0},{1,-1,0},{1,0,1},{1,0,-1},{0,1,1},{0,1,-1},{1,0,0},{1,0,0},{0,1,0},{0,1,0},{0,0,1},{0,0,1}};
  for (int d = 0; d < 12; d++) for (int j = 0; j < 3; j++) { o[d][j] = u[d][j]; o[23 - d][j] = -u[d][j]; }
  P = N * N * N; NB = malloc(4L * P * W);
#define ID(x,y,q) ((((x)%N+N)%N) + N*((((y)%N+N)%N) + N*(((q)%N+N)%N)))
  for (int q = 0; q < N; q++) for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) for (int d = 0; d < W; d++) NB[ID(x,y,q) * W + d] = ID(x + o[d][0], y + o[d][1], q + o[d][2]);
  // trades
  int (*tr)[4] = malloc(16 * 4000), nt = 0;
  for (int a = 0; a < W; a++) for (int b = a + 1; b < W; b++) for (int e = a + 1; e < W; e++) for (int f = e + 1; f < W; f++)
    if (e != b && f != b && o[a][0] + o[b][0] == o[e][0] + o[f][0] && o[a][1] + o[b][1] == o[e][1] + o[f][1] && o[a][2] + o[b][2] == o[e][2] + o[f][2]) { tr[nt][0] = a; tr[nt][1] = b; tr[nt][2] = e; tr[nt][3] = f; nt++; }
  const int NPERM = 32; short *perm = malloc(2L * NPERM * nt);
  for (int k = 0; k < NPERM; k++) { short *p = perm + (long)k * nt; for (int i = 0; i < nt; i++) p[i] = i; for (int i = nt - 1; i > 0; i--) { int j = r64() % (i + 1); short t = p[i]; p[i] = p[j]; p[j] = t; } }
  const long POOL = 1 << 20; V *pool = aligned_alloc(32, 32L * POOL); for (long i = 0; i < POOL; i++) pool[i] = rv();
  V (*A)[W] = aligned_alloc(32, 32L * W * P), (*B)[W] = aligned_alloc(32, 32L * W * P), (*M)[W] = aligned_alloc(32, 32L * W * P);
  V *S = aligned_alloc(32, 32L * P), *CR = aligned_alloc(32, 32L * P), *HB = aligned_alloc(32, 32L * P);
  signed char *into = malloc((long)NW * P); int *fat = malloc(4L * NW * P); // into: way index d such that point is held by NB[n][d], -1 standing
  memset(into, -1, (long)NW * P); memset(fat, 0, 4L * NW * P);
  u32 *best = calloc((long)NW * P, 4); unsigned char *noff = calloc((long)NW * P, 1); unsigned char *hc = calloc((long)NW * P, 1);
  for (int n = 0; n < P; n++) { S[n] = ~(V){0}; HB[n] = (V){0}; for (int d = 0; d < W; d++) A[n][d] = bern(.02); }
  int bp[2] = {ID(0,0,0), ID(D[0],D[1],D[2])}; double br[2] = {bA, bB};
  int isb[2]; (void)isb;
  char *body = calloc(P, 1); body[bp[0]] = 1; body[bp[1]] = 2;
  double dn = sqrt(D[0]*D[0] + D[1]*D[1] + D[2]*D[2]); double uh[3] = {D[0]/dn, D[1]/dn, D[2]/dn};
  // offers list
  typedef struct { int w, n, m, d; u32 c; } Off; long cap = 4000000; Off *ol = malloc(sizeof(Off) * cap);
  int *ret = malloc(4L * NW * P + 16); long nret;
  // accumulators per body: [0] push (editor), [1] push any-direction (won offers with body, toward partner), [2] kw weights, [3..9] held dipole by |r|^2 shell 1..8 (sum over points of folded * r_hat . u),
  // [10] meet dipole shell 1 (meetings at neighbour points), [11] lit dipole shell1 (lit rays at neighbour), [12] incoming flux: rays at neighbours heading at body, dipole
  enum { NR = 30 }; int BF = getenv("BF") ? atoi(getenv("BF")) : 0; int TRM = getenv("TRM") ? atoi(getenv("TRM")) : 0;
  double acc[2][NR], vac[4]; memset(acc, 0, sizeof acc); memset(vac, 0, sizeof vac);
  // neighbourhood offsets within |r|^2<=8
  int nofs = 0, ofs[200][4]; for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) for (int q = -2; q <= 2; q++) { int r2 = x*x + y*y + q*q; if (r2 > 0 && r2 <= 8) { ofs[nofs][0] = x; ofs[nofs][1] = y; ofs[nofs][2] = q; ofs[nofs][3] = r2; nofs++; } }
  long blk = 0; double (*pw)[2][3] = calloc(NW, sizeof *pw); long nmeas = 0;
  for (long t = 0; t < warm + T; t++) {
    int meas = t >= warm;
    // ---- /1 annihilation: meetings across an edge ----
    long no = 0;
    for (int n = 0; n < P; n++) for (int d = 0; d < 12; d++) {
      int m = NB[n * W + d]; V mt = A[n][d] & A[m][23 - d]; M[n][d] = mt; M[m][23 - d] = mt;
      if (pc(mt) == 0) continue; // fast skip
      A[n][d] &= ~mt; A[m][23 - d] &= ~mt;
      V of = mt & S[n] & S[m];
      for (int q = 0; q < 4; q++) { u64 x = of[q]; while (x) { int l = __builtin_ctzll(x); x &= x - 1; int w = q * 64 + l;
        u32 cc = (u32)mix(mix(((u64)t * P + n) * 12 + d) ^ ((u64)w << 1) ^ ((u64)sd * 0xD1B54A32D192ED03ULL)) | 1u;
        if (no >= cap) { cap *= 2; ol = realloc(ol, sizeof(Off) * cap); }
        ol[no].w = w; ol[no].n = n; ol[no].m = m; ol[no].d = d; ol[no].c = cc; no++;
        noff[IX(w, n)]++; noff[IX(w, m)]++;
        u32 *bn = &best[IX(w, n)], *bm = &best[IX(w, m)]; if (cc > *bn) *bn = cc; if (cc > *bm) *bm = cc; } }
    }
    // kw readout before contest (needs meetings): weight 1/(1+rivals), rivals = other meetings at either end
    if (meas) for (int j = 0; j < 2; j++) { int i = bp[j]; double sg = j ? -1 : 1;
      for (int d = 0; d < W; d++) { V mt = M[i][d]; if (pc(mt) == 0) continue; int m = NB[i * W + d]; double pr = sg * (o[d][0]*uh[0] + o[d][1]*uh[1] + o[d][2]*uh[2]);
        for (int q = 0; q < 4; q++) { u64 x = mt[q]; while (x) { int l = __builtin_ctzll(x); x &= x - 1; int w = q * 64 + l; int k = 0;
          for (int e = 0; e < W; e++) { k += bit(M[i][e], w); k += bit(M[m][e], w); } // meeting itself counted twice
          acc[j][2] += pr / (k - 1); } } } }
    // breakdown at body edges: [13] meetings, [14] offers, [15] expected wins (1/(1+rival offers at both ends)), [16] expected editor push (= half of wins with body swallowed), [17] u stands given meeting, [18] stand(u) all ways, [19..21] monopoles meet/offer/expected win
    if (meas) for (int j = 0; j < 2; j++) { int i = bp[j]; double sg = j ? -1 : 1;
      for (int d = 0; d < W; d++) { int m = NB[i * W + d]; double pr = sg * (o[d][0]*uh[0] + o[d][1]*uh[1] + o[d][2]*uh[2]); V mt = M[i][d]; V of = mt & S[i] & S[m];
        acc[j][13] += pr * pc(mt); acc[j][14] += pr * pc(of); acc[j][17] += pr * pc(mt & S[m]); acc[j][18] += pr * pc(S[m]); acc[j][19] += pc(mt); acc[j][20] += pc(of);
        for (int q = 0; q < 4; q++) { u64 x = of[q]; while (x) { int l = __builtin_ctzll(x); x &= x - 1; int w = q * 64 + l; int k = noff[IX(w, i)] + noff[IX(w, m)] - 1; // offers touching either end incl. this one once
          acc[j][15] += pr / k; acc[j][21] += 1.0 / k; if (!body[m]) { acc[j][16] += 0.5 * pr / k; pw[w][j][2] += 0.5 * pr / k; } } } } }
    // contest
    for (long k = 0; k < no; k++) { Off *f = &ol[k];
      if (best[IX(f->w, f->n)] == f->c && best[IX(f->w, f->m)] == f->c) {
        int flip = (f->c >> 7) & 1; int uu = flip ? f->m : f->n, vv = flip ? f->n : f->m; int dd = flip ? 23 - f->d : f->d; // dd: way from uu to vv
        if (meas) for (int j = 0; j < 2; j++) { int i = bp[j]; double sg = j ? -1 : 1;
          if (vv == i || uu == i) { int dpart = (uu == i) ? dd : 23 - dd; // way from body to partner
            acc[j][1] += sg * (o[dpart][0]*uh[0] + o[dpart][1]*uh[1] + o[dpart][2]*uh[2]); }
          if (vv == i && !body[uu]) { double v = sg * (-(o[dd][0]*uh[0] + o[dd][1]*uh[1] + o[dd][2]*uh[2])); acc[j][0] += v; acc[j][26] += 1; pw[f->w][j][1] += v; } }
        if (BF || !body[vv]) { hc[IX(f->w, uu)]++; HB[uu][f->w >> 6] |= 1ULL << (f->w & 63); into[IX(f->w, vv)] = 23 - dd; fat[IX(f->w, vv)] = t; S[vv][f->w >> 6] &= ~(1ULL << (f->w & 63)); }
        if (meas) vac[1] += 1;
      } }
    for (long k = 0; k < no; k++) { best[IX(ol[k].w, ol[k].n)] = 0; best[IX(ol[k].w, ol[k].m)] = 0; noff[IX(ol[k].w, ol[k].n)] = 0; noff[IX(ol[k].w, ol[k].m)] = 0; }
    if (meas) vac[0] += no;
    // ---- /c movement, /4 arrival ----
    for (int n = 0; n < P; n++) for (int d = 0; d < W; d++) B[n][d] = A[NB[n * W + 23 - d]][d];
    { void *x = A; A = B; B = x; }
    for (int i = 0; i < 4096; i++) pool[r64() % POOL] = rv();
    // ---- /t trade, every trade on an even coin, order drawn per point ----
    for (int n = 0; n < P; n += 4) { u64 r = r64(); short *p = perm + (long)(r % NPERM) * nt; int rev = (r >> 20) & 1; long ps = (r >> 21) % (POOL - 4L * nt);
      V *a0 = A[n], *a1 = A[n + 1], *a2 = A[n + 2], *a3 = A[n + 3]; V mk[4]; for (int k = 0; k < 4; k++) { V f = ~S[n + k], h = HB[n + k]; mk[k] = TRM == 0 ? ~(V){0} : TRM == 1 ? f : TRM == 2 ? h : TRM == 3 ? (f | h) : ~f & ~h; }
      for (int i = 0; i < nt; i++) { int *q = tr[p[rev ? nt - 1 - i : i]]; const V *pp = pool + ps + 4 * i;
#define TRD(a, k) { V x = a[q[0]], y = a[q[1]], e = a[q[2]], f = a[q[3]]; V s = ((x & y & ~e & ~f) | (~x & ~y & e & f)) & pp[k] & mk[k]; a[q[0]] = x ^ s; a[q[1]] = y ^ s; a[q[2]] = e ^ s; a[q[3]] = f ^ s; }
        TRD(a0, 0) TRD(a1, 1) TRD(a2, 2) TRD(a3, 3) } }
    // ---- /2 creation: lights_around (all or none), then unfold ----
    for (int n = 0; n < P; n++) { V any = {0}, bad = {0};
      for (int d = 0; d < W; d++) { V dk = ~(A[n][d] | A[n][23 - d]); any |= dk; bad |= dk & A[NB[n * W + d]][d]; }
      CR[n] = any & ~bad; }
    // gave: buffered, read from A, write to B copy
    for (int n = 0; n < P; n++) for (int d = 0; d < W; d++) B[n][d] = A[n][d];
    for (int n = 0; n < P; n++) { V cr = CR[n]; if (pc(cr) == 0) continue; for (int d = 0; d < W; d++) { V dk = ~(A[n][d] | A[n][23 - d]) & cr; B[NB[n * W + d]][d] |= dk; } }
    // unfold (reads into as after /1)
    nret = 0;
    if (meas) for (int j = 0; j < 2; j++) { int i = bp[j]; double sg = j ? -1 : 1; for (int d = 0; d < W; d++) { int m = NB[i * W + d]; double pr = sg * (o[d][0]*uh[0] + o[d][1]*uh[1] + o[d][2]*uh[2]); int c = pc(CR[m]); acc[j][24] += pr * c; acc[j][25] += c; } acc[j][27] += pc(CR[i]); }
    for (int n = 0; n < P; n++) { V cr = CR[n]; for (int q = 0; q < 4; q++) { u64 x = cr[q]; while (x) { int l = __builtin_ctzll(x); x &= x - 1; int w = q * 64 + l;
      if (into[IX(w, n)] >= 0) { ret[nret++] = (int)IX(w, n); continue; }
      if (!hc[IX(w, n)]) continue;
      int bestk = -1, bf = -1; for (int d = 0; d < W; d++) { int m = NB[n * W + d]; long im = IX(w, m); if (into[im] >= 0 && NB[m * W + into[im]] == n) { if (fat[im] > bf || (fat[im] == bf && m > bestk)) { bf = fat[im]; bestk = m; } } }
      if (bestk >= 0) ret[nret++] = (int)IX(w, bestk); } } }
    for (long k = 0; k < nret; k++) { long id = ret[k]; if (into[id] < 0) continue; int w = id % NW, n = id / NW; { int hu = NB[n * W + into[id]]; if (--hc[IX(w, hu)] == 0) HB[hu][w >> 6] &= ~(1ULL << (w & 63)); } into[id] = -1; S[n][w >> 6] |= 1ULL << (w & 63); }
    { void *x = A; A = B; B = x; }
    // ---- /S.1 emission ----
    for (int j = 0; j < 2; j++) if (br[j] > 0) for (int d = 0; d < W; d++) A[bp[j]][d] |= bern(br[j]);
    // ---- readouts on the state after the tick ----
    if (meas) {
      for (int j = 0; j < 2; j++) { int i = bp[j]; double sg = j ? -1 : 1; int x0 = i % N, y0 = i / N % N, q0 = i / N / N;
        for (int k = 0; k < nofs; k++) { int m = ID(x0 + ofs[k][0], y0 + ofs[k][1], q0 + ofs[k][2]); double r = sqrt(ofs[k][3]); double pr = sg * (ofs[k][0]*uh[0] + ofs[k][1]*uh[1] + ofs[k][2]*uh[2]) / r;
          int r2 = ofs[k][3]; int sh = r2 == 1 ? 3 : r2 == 2 ? 4 : r2 == 3 ? 5 : r2 == 4 ? 6 : r2 == 5 ? 7 : r2 == 6 ? 8 : 9; // 8 -> 9
          acc[j][sh] += pr * (NW - pc(S[m])) / (double)NW;
          if (r2 <= 2) { int mc = 0, lc = 0, inc = 0; for (int d = 0; d < W; d++) { mc += pc(M[m][d]); lc += pc(A[m][d]);
              // incoming: ray at m heading toward body i: o[d] = -(offset)
              if (o[d][0] == -ofs[k][0] && o[d][1] == -ofs[k][1] && o[d][2] == -ofs[k][2]) inc += pc(A[m][d]); }
            acc[j][10] += pr * mc / (double)NW; acc[j][11] += pr * lc / (double)NW; acc[j][12] += pr * inc / (double)NW; } } }
      for (int j = 0; j < 2; j++) { int i = bp[j]; double sg = j ? -1 : 1; for (int w = 0; w < NW; w++) { int dd = into[IX(w, i)]; if (dd >= 0) { double v = sg * (o[dd][0]*uh[0] + o[dd][1]*uh[1] + o[dd][2]*uh[2]); acc[j][22] += v; acc[j][23] += 1; pw[w][j][0] += v; } } }
      nmeas++;
      if (t % 10 == 0) { long lit = 0, st = 0; for (int n = 0; n < P; n += 7) { st += pc(S[n]); for (int d = 0; d < W; d++) lit += pc(A[n][d]); } vac[2] += lit / (double)W / ((P + 6) / 7) / NW; vac[3] += st / (double)((P + 6) / 7) / NW; }
      if ((t - warm) % BL == BL - 1) { printf("{\"blk\":%ld,\"A\":[", blk); for (int r = 0; r < 28; r++) printf("%s%.6g", r ? "," : "", acc[0][r] / BL / NW); printf("],\"B\":[");
        for (int r = 0; r < 28; r++) printf("%s%.6g", r ? "," : "", acc[1][r] / BL / NW); printf("],\"offers\":%.5g,\"folds\":%.5g,\"lit\":%.5f,\"stand\":%.5f}\n", vac[0] / BL / NW / P, vac[1] / BL / NW / P, vac[2] / (BL / 10.), vac[3] / (BL / 10.));
        fflush(stdout); memset(acc, 0, sizeof acc); memset(vac, 0, sizeof vac); blk++; }
    }
  }
  { const char *nm[3] = {"sinks", "push", "pushRB"}; printf("{\"perworld\":{"); for (int k = 0; k < 3; k++) { double m[3] = {0}, q[3] = {0}; for (int w = 0; w < NW; w++) { double a = pw[w][0][k] / nmeas, b = pw[w][1][k] / nmeas, c2 = (a + b) / 2; m[0] += a; m[1] += b; m[2] += c2; q[0] += a * a; q[1] += b * b; q[2] += c2 * c2; }
    printf("%s\"%s\":[", k ? "," : "", nm[k]); for (int z = 0; z < 3; z++) { double mu = m[z] / NW, se = sqrt((q[z] / NW - mu * mu) / (NW - 1)); printf("%s%.6f,%.6f", z ? "," : "", mu, se); } printf("]"); } printf("},\"ticks\":%ld}\n", nmeas); }
  return 0;
}

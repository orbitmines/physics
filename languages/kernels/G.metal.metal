//! tick SNAP CLEAR SWEEP TOTAL MEET0 TAKE CREATE1 LOCATE LEAD CARRY FUNNEL TAGCARRY@z TAGFUNNEL@z CREATE3 GATHER | APPLY SETTLE SNAP SWEEP ARRIVED

#include <metal_stdlib>
using namespace metal;
#define f32 float
#define u32 uint
#define i32 int
#define f32_of_u(x) ((float)(x))
#define i32_of_u(x) ((int)(x))
#define i32_of_f(x) ((int)(x))
#define u32_of_i(x) ((uint)(x))
#define absf(x) fabs(x)
#define maxf(a, b) fmax(a, b)
#define clampf(x, lo, hi) clamp(x, lo, hi)
#define rnd(x) round(x)
#define select(a, b, c) ((c) ? (b) : (a))

struct Par { u32 cells; u32 A; u32 N; u32 K; f32 DEG; u32 holes; u32 tick; u32 tags; u32 z; u32 entries; u32 outs; u32 bod; u32 beam; u32 whom; u32 track; u32 rungs; u32 span; u32 part; };

u32 nA(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 a, u32 c) {
  return a * P.cells + c;
}

u32 wA(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 a, u32 c) {
  return P.cells * P.A + a * P.cells + c;
}

u32 dA(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 a, u32 c) {
  return 2u * P.cells * P.A + a * P.cells + c;
}

u32 fA(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 a, u32 c) {
  return 3u * P.cells * P.A + a * P.cells + c;
}

u32 tA(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 a, u32 c) {
  return 4u * P.cells * P.A + a * P.cells + c;
}

u32 aA(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 a, u32 c) {
  return 5u * P.cells * P.A + a * P.cells + c;
}

u32 eA(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 a, u32 c) {
  return 6u * P.cells * P.A + a * P.cells + c;
}

u32 kA(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 a, u32 c) {
  return 7u * P.cells * P.A + a * P.cells + c;
}

u32 gA(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 a, u32 c) {
  return 8u * P.cells * P.A + a * P.cells + c;
}

u32 bA(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 z, u32 a, u32 c) {
  return (9u + 2u * z) * P.cells * P.A + a * P.cells + c;
}

u32 beA(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 z, u32 a, u32 c) {
  return (10u + 2u * z) * P.cells * P.A + a * P.cells + c;
}

u32 swA(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 a, u32 c) {
  return (9u + 2u * (P.tags - 1u)) * P.cells * P.A + a * P.cells + c;
}

u32 sA(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 a, u32 c) {
  return (10u + 2u * (P.tags - 1u)) * P.cells * P.A + a * P.cells + c;
}

u32 lA(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 i) {
  return (11u + 2u * (P.tags - 1u)) * P.cells * P.A + i;
}

i32 tap(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 c, u32 a, f32 sign, u32 k) {
  f32 px = f32_of_u(c % P.N) + sign * dir[a].z;
  f32 py = f32_of_u(c / P.N) + sign * dir[a].w;
  i32 x0 = i32_of_f(floor(px));
  i32 y0 = i32_of_f(floor(py));
  i32 tx = x0 + i32_of_u(k % 2u);
  i32 ty = y0 + i32_of_u(k / 2u);
  if (tx < 0 || ty < 0 || tx >= i32_of_u(P.N) || ty >= i32_of_u(P.N)) { return -1; }
  return ty * i32_of_u(P.N) + tx;
}

f32 tapw(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 c, u32 a, f32 sign, u32 k) {
  f32 px = f32_of_u(c % P.N) + sign * dir[a].z;
  f32 py = f32_of_u(c / P.N) + sign * dir[a].w;
  f32 fx = px - floor(px);
  f32 fy = py - floor(py);
  f32 wx = select(1.0 - fx, fx, (k % 2u) == 1u);
  f32 wy = select(1.0 - fy, fy, (k / 2u) == 1u);
  return wx * wy;
}

u32 opp(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 a) {
  return (a + P.A / 2u) % P.A;
}

f32 owns(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 c, u32 a) {
  return clampf(st[gA(st, cel, dir, P, a, c)] * (P.DEG / f32_of_u(P.A)), 0.0, 1.0);
}

i32 hopc(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 c, u32 a) {
  i32 hx = i32_of_f(select(-floor(0.5 - dir[a].z), floor(dir[a].z + 0.5), dir[a].z >= 0.0));
  i32 hy = i32_of_f(select(-floor(0.5 - dir[a].w), floor(dir[a].w + 0.5), dir[a].w >= 0.0));
  i32 tx = i32_of_u(c % P.N) + hx;
  i32 ty = i32_of_u(c / P.N) + hy;
  if (tx < 0 || ty < 0 || tx >= i32_of_u(P.N) || ty >= i32_of_u(P.N)) { return -1; }
  return ty * i32_of_u(P.N) + tx;
}

f32 view(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 a, u32 c) {
  f32 m = 0.0;
  m = st[wA(st, cel, dir, P, a, c)] + st[tA(st, cel, dir, P, a, c)] + st[aA(st, cel, dir, P, a, c)];
  return maxf(0.0, m);
}

f32 moving(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 a, u32 c) {
  return view(st, cel, dir, P, a, c);
}

f32 moving_of(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 z, u32 a, u32 c) {
  f32 had = 0.0;
  f32 whole = 0.0;
  had = st[bA(st, cel, dir, P, z, a, c)];
  whole = st[wA(st, cel, dir, P, a, c)];
  if (had <= 0.0 || whole <= 0.0) { return 0.0; }
  f32 f = 0.0;
  f = (whole + st[tA(st, cel, dir, P, a, c)] + st[aA(st, cel, dir, P, a, c)]) / whole;
  if (f < 0.0) { f = 0.0; }
  return had * f;
}

f32 crossing(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 i, u32 j) {
  if (P.tags < 3u) { return 0.0; }
  f32 wi = st[P.cells * P.A + i];
  f32 wj = st[P.cells * P.A + j];
  if (wi <= 0.0 || wj <= 0.0) { return 0.0; }
  f32 f1i = st[9u * P.cells * P.A + i] / wi;
  f32 f1j = st[9u * P.cells * P.A + j] / wj;
  f32 alli = 0.0;
  f32 allj = 0.0;
  for (u32 z = 0u; z < P.tags - 1u; z++) {
    alli = alli + st[(9u + 2u * z) * P.cells * P.A + i];
    allj = allj + st[(9u + 2u * z) * P.cells * P.A + j];
  }
  alli = alli / wi;
  allj = allj / wj;
  return f1i * (allj - f1j) + (alli - f1i) * f1j;
}

f32 bodily(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 i) {
  f32 w = st[P.cells * P.A + i];
  if (w <= 0.0) { return 0.0; }
  f32 b = 0.0;
  for (u32 z = 0u; z < P.tags - 1u; z++) {
    b = b + st[(9u + 2u * z) * P.cells * P.A + i];
  }
  return clampf(b / w, 0.0, 1.0);
}

f32 others_fold(device f32* st, device f32* cel, const device float4* dir, constant Par& P, u32 tag, u32 c, u32 b) {
  i32 q = hopc(st, cel, dir, P, c, b);
  if (q < 0) { return 0.0; }
  u32 qc = u32_of_i(q);
  u32 a = opp(st, cel, dir, P, b);
  u32 i = a * P.cells + qc;
  f32 whole = st[P.cells * P.A + i];
  if (whole <= 0.0) { return 0.0; }
  f32 own = 0.0;
  if (tag >= 1u && tag < P.tags) { own = st[(9u + 2u * (tag - 1u)) * P.cells * P.A + i] / whole; }
  f32 body = bodily(st, cel, dir, P, i);
  f32 others = body - own;
  f32 written = (st[3u * P.cells * P.A + i] - st[8u * P.cells * P.A + i]) * (P.DEG / f32_of_u(P.A));
  if (others <= 0.0 || written <= 0.0) { return 0.0; }
  f32 there_b = 0.0;
  f32 inside = 0.0;
  for (u32 k = 0u; k < 4u; k++) {
    i32 to = tap(st, cel, dir, P, qc, a, 1.0, k);
    f32 tw = tapw(st, cel, dir, P, qc, a, 1.0, k);
    if (to >= 0) {
      inside = inside + tw;
      there_b = there_b + tw * bodily(st, cel, dir, P, b * P.cells + u32_of_i(to));
    }
  }
  if (inside < 1.0) { there_b = there_b + (1.0 - inside) * bodily(st, cel, dir, P, b * P.cells + qc); }
  return written * others * (1.0 - 0.5 * there_b) / (0.5 + 0.5 * (body - there_b));
}

f32 meet0_gate(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return clampf(F, 0.0, 1.0);
}

f32 meet0_rays(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return (-2.0);
}

f32 meet0_space(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return 0.0;
}

f32 meet0_folds(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return 1.0;
}

f32 meet1_gate(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return clampf((((1.0 - rho)) * F), 0.0, 1.0);
}

f32 meet1_rays(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return 0.0;
}

f32 meet1_space(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return 1.0;
}

f32 meet1_folds(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return 0.0;
}

f32 meet2_gate(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return clampf((((1.0 - rho)) * F), 0.0, 1.0);
}

f32 meet2_rays(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return 0.0;
}

f32 meet2_space(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return 1.0;
}

f32 meet2_folds(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return 0.0;
}

f32 meet3_gate(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return clampf((((xi * ((1.0 - ((1.0 - (xi * xi))))))) * F), 0.0, 1.0);
}

f32 meet3_rays(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return 0.0;
}

f32 meet3_space(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return (-1.0);
}

f32 meet3_folds(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return 0.0;
}

f32 point0_gate(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return clampf((1.0 - omega), 0.0, 1.0);
}

f32 point1_gate(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return clampf(pow(((1.0 - rho)), DEG), 0.0, 1.0);
}

f32 point2_gate(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return clampf(((nf / DEG) * (pow(((1.0 - rho)), DEG))), 0.0, 1.0);
}

f32 point3_gate(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return clampf((((((xi * hold) + 1.0) - xi)) * (pow(((1.0 - rho)), DEG))), 0.0, 1.0);
}

f32 point4_gate(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return clampf((((((1.0 - omega)) * ((1.0 - ((((xi * hold) + 1.0) - xi)))))) * (pow(((1.0 - rho)), DEG))), 0.0, 1.0);
}

f32 point5_gate(device f32* st, device f32* cel, const device float4* dir, constant Par& P, f32 rho, f32 nf) {
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  return clampf((((1.0 - ((((xi * hold) + 1.0) - xi)))) * (pow(((1.0 - rho)), DEG))), 0.0, 1.0);
}

//! kernel SNAP over cells*A
kernel void SNAP(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  if (i >= P.cells * P.A) { return; }
  st[P.cells * P.A + i] = st[i];
  st[8u * P.cells * P.A + i] = st[3u * P.cells * P.A + i];
  st[2u * P.cells * P.A + i] = 0.0;
  st[4u * P.cells * P.A + i] = 0.0;
  st[5u * P.cells * P.A + i] = 0.0;
  st[6u * P.cells * P.A + i] = 0.0;
  st[7u * P.cells * P.A + i] = 0.0;
  for (u32 z = 0u; z < P.tags - 1u; z++) {
    st[(10u + 2u * z) * P.cells * P.A + i] = 0.0;
  }
}

//! kernel CLEAR over cells
kernel void CLEAR(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  if (i >= P.cells) { return; }
  cel[3u * P.cells + i] = 0.0;
  cel[6u * P.cells + i] = 0.0;
}

//! kernel SWEEP over cells
kernel void SWEEP(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  u32 c = i;
  if (i >= P.cells) { return; }
  f32 s = 0.0;
  for (u32 a = 0u; a < P.A; a++) {
    s = s + clampf(st[wA(st, cel, dir, P, a, c)], 0.0, 1.0);
  }
  cel[0u * P.cells + c] = s / f32_of_u(P.A);
}

//! kernel GATHER over holes*A
kernel void GATHER(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  if (i >= P.holes * P.A) { return; }
  u32 h = i / P.A;
  u32 a = i % P.A;
  i32 cx = i32_of_f(dir[P.A + h].x);
  i32 cy = i32_of_f(dir[P.A + h].y);
  st[sA(st, cel, dir, P, 0u, i)] = 0.0;
  st[sA(st, cel, dir, P, 0u, P.holes * P.A + i)] = 0.0;
  if (cx < 0 || cy < 0 || cx >= i32_of_u(P.N) || cy >= i32_of_u(P.N)) { return; }
  u32 c = u32_of_i(cy) * P.N + u32_of_i(cx);
  st[sA(st, cel, dir, P, 0u, i)] = view(st, cel, dir, P, a, c);
  st[sA(st, cel, dir, P, 0u, P.holes * P.A + i)] = st[gA(st, cel, dir, P, a, c)];
  i32 nx = cx + i32_of_f(select(-floor(0.5 - dir[a].z), floor(dir[a].z + 0.5), dir[a].z >= 0.0));
  i32 ny = cy + i32_of_f(select(-floor(0.5 - dir[a].w), floor(dir[a].w + 0.5), dir[a].w >= 0.0));
  u32 inside = select(0u, 1u, nx >= 0 && ny >= 0 && nx < i32_of_u(P.N) && ny < i32_of_u(P.N));
  u32 nc = select(0u, u32_of_i(ny) * P.N + u32_of_i(nx), inside == 1u);
  for (u32 b = 0u; b < P.A; b++) {
    st[sA(st, cel, dir, P, 0u, 2u * P.holes * P.A + i * P.A + b)] = select(0.0, st[gA(st, cel, dir, P, b, nc)], inside == 1u);
  }
  for (u32 b = 0u; b < P.A; b++) {
    st[sA(st, cel, dir, P, 0u, (2u + P.A) * P.holes * P.A + i * P.A + b)] = st[lA(st, cel, dir, P, P.holes * P.A + i * P.A + b)];
  }
  st[sA(st, cel, dir, P, 0u, (2u + 2u * P.A) * P.holes * P.A + i)] = st[lA(st, cel, dir, P, i)];
}

//! kernel APPLY over one
kernel void APPLY(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  if (i >= 1u) { return; }
  for (u32 e = 0u; e < P.entries; e++) {
    u32 k = u32_of_i(i32_of_f(dir[P.A + 2u * 64u + 7u + e].x));
    f32 amount = dir[P.A + 2u * 64u + 7u + e].y;
    i32 tag = i32_of_f(dir[P.A + 2u * 64u + 7u + e].z);
    f32 kind = dir[P.A + 2u * 64u + 7u + e].w;
    st[2u * P.cells * P.A + k] = st[2u * P.cells * P.A + k] + amount;
    if (kind < 0.5) {
      st[5u * P.cells * P.A + k] = st[5u * P.cells * P.A + k] + amount;
    } else {
      st[6u * P.cells * P.A + k] = st[6u * P.cells * P.A + k] + amount;
      if (tag > 0 && tag < i32_of_u(P.tags)) { st[(10u + 2u * u32_of_i(tag - 1)) * P.cells * P.A + k] = st[(10u + 2u * u32_of_i(tag - 1)) * P.cells * P.A + k] + amount; }
    }
  }
}

//! kernel MEET0 over cells
kernel void MEET0(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  u32 c = i;
  if (i >= P.cells) { return; }
  f32 rho = cel[0u * P.cells + c];
  f32 nf = cel[1u * P.cells + c];
  f32 dSpace = 0.0;
  f32 gone = 0.0;
  f32 cross = 0.0;
  for (u32 a = 0u; a < P.A; a++) {
    u32 o = opp(st, cel, dir, P, a);
    f32 facing = 0.0;
    f32 mixed = 0.0;
    f32 inside = 0.0;
    f32 there_b = 0.0;
    for (u32 q = 0u; q < 4u; q++) {
      i32 to = tap(st, cel, dir, P, c, a, 1.0, q);
      f32 tw = tapw(st, cel, dir, P, c, a, 1.0, q);
      if (to >= 0) {
        inside = inside + tw;
        u32 j = o * P.cells + u32_of_i(to);
        f32 aj = clampf(st[P.cells * P.A + j], 0.0, 1.0);
        facing = facing + tw * aj;
        mixed = mixed + tw * aj * crossing(st, cel, dir, P, a * P.cells + c, j);
        there_b = there_b + tw * bodily(st, cel, dir, P, j);
      }
    }
    if (inside < 1.0) {
      u32 jm = o * P.cells + c;
      f32 am = clampf(st[P.cells * P.A + jm], 0.0, 1.0);
      facing = facing + (1.0 - inside) * am;
      mixed = mixed + (1.0 - inside) * am * crossing(st, cel, dir, P, a * P.cells + c, jm);
      there_b = there_b + (1.0 - inside) * bodily(st, cel, dir, P, jm);
    }
      f32 w = clampf(st[wA(st, cel, dir, P, a, c)], 0.0, 1.0) * facing * meet0_gate(st, cel, dir, P, rho, nf);
      if (w > 0.0) {
        st[kA(st, cel, dir, P, a, c)] = st[kA(st, cel, dir, P, a, c)] + w * meet0_rays(st, cel, dir, P, rho, nf) / 2.0;
        f32 ds = w * meet0_space(st, cel, dir, P, rho, nf) / 2.0;
        dSpace = dSpace + ds * (P.DEG / f32_of_u(P.A));
        f32 mine = 0.5 + 0.5 * (bodily(st, cel, dir, P, a * P.cells + c) - there_b);
        st[fA(st, cel, dir, P, a, c)] = maxf(0.0, st[fA(st, cel, dir, P, a, c)] + w * meet0_folds(st, cel, dir, P, rho, nf) * mine);
        gone = gone + maxf(0.0, w * meet0_folds(st, cel, dir, P, rho, nf) / 2.0) * (P.DEG / f32_of_u(P.A));
        cross = cross + maxf(0.0, w * meet0_folds(st, cel, dir, P, rho, nf) / 2.0) * (P.DEG / f32_of_u(P.A)) * mixed / maxf(facing, 0.000000000001);
      }
  }
  for (u32 a = 0u; a < P.A; a++) {
    u32 o = opp(st, cel, dir, P, a);
    f32 facing = 0.0;
    f32 mixed = 0.0;
    f32 inside = 0.0;
    f32 there_b = 0.0;
    for (u32 q = 0u; q < 4u; q++) {
      i32 to = tap(st, cel, dir, P, c, a, 1.0, q);
      f32 tw = tapw(st, cel, dir, P, c, a, 1.0, q);
      if (to >= 0) {
        inside = inside + tw;
        u32 j = o * P.cells + u32_of_i(to);
        f32 aj = clampf(st[P.cells * P.A + j], 0.0, 1.0);
        facing = facing + tw * aj;
        mixed = mixed + tw * aj * crossing(st, cel, dir, P, a * P.cells + c, j);
        there_b = there_b + tw * bodily(st, cel, dir, P, j);
      }
    }
    if (inside < 1.0) {
      u32 jm = o * P.cells + c;
      f32 am = clampf(st[P.cells * P.A + jm], 0.0, 1.0);
      facing = facing + (1.0 - inside) * am;
      mixed = mixed + (1.0 - inside) * am * crossing(st, cel, dir, P, a * P.cells + c, jm);
      there_b = there_b + (1.0 - inside) * bodily(st, cel, dir, P, jm);
    }
      f32 w = clampf(st[wA(st, cel, dir, P, a, c)], 0.0, 1.0) * facing * meet1_gate(st, cel, dir, P, rho, nf);
      if (w > 0.0) {
        st[kA(st, cel, dir, P, a, c)] = st[kA(st, cel, dir, P, a, c)] + w * meet1_rays(st, cel, dir, P, rho, nf) / 2.0;
        f32 ds = w * meet1_space(st, cel, dir, P, rho, nf) / 2.0;
        dSpace = dSpace + ds * (P.DEG / f32_of_u(P.A));
        f32 mine = 0.5 + 0.5 * (bodily(st, cel, dir, P, a * P.cells + c) - there_b);
        st[fA(st, cel, dir, P, a, c)] = maxf(0.0, st[fA(st, cel, dir, P, a, c)] + w * meet1_folds(st, cel, dir, P, rho, nf) * mine);
        gone = gone + maxf(0.0, w * meet1_folds(st, cel, dir, P, rho, nf) / 2.0) * (P.DEG / f32_of_u(P.A));
        cross = cross + maxf(0.0, w * meet1_folds(st, cel, dir, P, rho, nf) / 2.0) * (P.DEG / f32_of_u(P.A)) * mixed / maxf(facing, 0.000000000001);
      }
  }
  for (u32 a = 0u; a < P.A; a++) {
    u32 o = opp(st, cel, dir, P, a);
    f32 facing = 0.0;
    f32 mixed = 0.0;
    f32 inside = 0.0;
    f32 there_b = 0.0;
    for (u32 q = 0u; q < 4u; q++) {
      i32 to = tap(st, cel, dir, P, c, a, 1.0, q);
      f32 tw = tapw(st, cel, dir, P, c, a, 1.0, q);
      if (to >= 0) {
        inside = inside + tw;
        u32 j = o * P.cells + u32_of_i(to);
        f32 aj = clampf(st[P.cells * P.A + j], 0.0, 1.0);
        facing = facing + tw * aj;
        mixed = mixed + tw * aj * crossing(st, cel, dir, P, a * P.cells + c, j);
        there_b = there_b + tw * bodily(st, cel, dir, P, j);
      }
    }
    if (inside < 1.0) {
      u32 jm = o * P.cells + c;
      f32 am = clampf(st[P.cells * P.A + jm], 0.0, 1.0);
      facing = facing + (1.0 - inside) * am;
      mixed = mixed + (1.0 - inside) * am * crossing(st, cel, dir, P, a * P.cells + c, jm);
      there_b = there_b + (1.0 - inside) * bodily(st, cel, dir, P, jm);
    }
      f32 w = clampf(st[wA(st, cel, dir, P, a, c)], 0.0, 1.0) * facing * meet2_gate(st, cel, dir, P, rho, nf);
      if (w > 0.0) {
        st[kA(st, cel, dir, P, a, c)] = st[kA(st, cel, dir, P, a, c)] + w * meet2_rays(st, cel, dir, P, rho, nf) / 2.0;
        f32 ds = w * meet2_space(st, cel, dir, P, rho, nf) / 2.0;
        dSpace = dSpace + ds * (P.DEG / f32_of_u(P.A));
        f32 mine = 0.5 + 0.5 * (bodily(st, cel, dir, P, a * P.cells + c) - there_b);
        st[fA(st, cel, dir, P, a, c)] = maxf(0.0, st[fA(st, cel, dir, P, a, c)] + w * meet2_folds(st, cel, dir, P, rho, nf) * mine);
        gone = gone + maxf(0.0, w * meet2_folds(st, cel, dir, P, rho, nf) / 2.0) * (P.DEG / f32_of_u(P.A));
        cross = cross + maxf(0.0, w * meet2_folds(st, cel, dir, P, rho, nf) / 2.0) * (P.DEG / f32_of_u(P.A)) * mixed / maxf(facing, 0.000000000001);
      }
  }
  for (u32 a = 0u; a < P.A; a++) {
    u32 o = opp(st, cel, dir, P, a);
    f32 facing = 0.0;
    f32 mixed = 0.0;
    f32 inside = 0.0;
    f32 there_b = 0.0;
    for (u32 q = 0u; q < 4u; q++) {
      i32 to = tap(st, cel, dir, P, c, a, 1.0, q);
      f32 tw = tapw(st, cel, dir, P, c, a, 1.0, q);
      if (to >= 0) {
        inside = inside + tw;
        u32 j = o * P.cells + u32_of_i(to);
        f32 aj = clampf(st[P.cells * P.A + j], 0.0, 1.0);
        facing = facing + tw * aj;
        mixed = mixed + tw * aj * crossing(st, cel, dir, P, a * P.cells + c, j);
        there_b = there_b + tw * bodily(st, cel, dir, P, j);
      }
    }
    if (inside < 1.0) {
      u32 jm = o * P.cells + c;
      f32 am = clampf(st[P.cells * P.A + jm], 0.0, 1.0);
      facing = facing + (1.0 - inside) * am;
      mixed = mixed + (1.0 - inside) * am * crossing(st, cel, dir, P, a * P.cells + c, jm);
      there_b = there_b + (1.0 - inside) * bodily(st, cel, dir, P, jm);
    }
      f32 w = clampf(st[wA(st, cel, dir, P, a, c)], 0.0, 1.0) * facing * meet3_gate(st, cel, dir, P, rho, nf);
      if (w > 0.0) {
        st[kA(st, cel, dir, P, a, c)] = st[kA(st, cel, dir, P, a, c)] + w * meet3_rays(st, cel, dir, P, rho, nf) / 2.0;
        f32 ds = w * meet3_space(st, cel, dir, P, rho, nf) / 2.0;
        dSpace = dSpace + ds * (P.DEG / f32_of_u(P.A));
        f32 mine = 0.5 + 0.5 * (bodily(st, cel, dir, P, a * P.cells + c) - there_b);
        st[fA(st, cel, dir, P, a, c)] = maxf(0.0, st[fA(st, cel, dir, P, a, c)] + w * meet3_folds(st, cel, dir, P, rho, nf) * mine);
        gone = gone + maxf(0.0, w * meet3_folds(st, cel, dir, P, rho, nf) / 2.0) * (P.DEG / f32_of_u(P.A));
        cross = cross + maxf(0.0, w * meet3_folds(st, cel, dir, P, rho, nf) / 2.0) * (P.DEG / f32_of_u(P.A)) * mixed / maxf(facing, 0.000000000001);
      }
  }
  cel[2u * P.cells + c] = cel[2u * P.cells + c] + dSpace;
  cel[3u * P.cells + c] = cel[3u * P.cells + c] + gone;
  cel[6u * P.cells + c] = cel[6u * P.cells + c] + cross;
}

//! kernel CREATE1 over cells
kernel void CREATE1(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  u32 c = i;
  if (i >= P.cells) { return; }
  f32 s = 0.0;
  for (u32 a = 0u; a < P.A; a++) {
    s = s + clampf(st[wA(st, cel, dir, P, a, c)] + st[tA(st, cel, dir, P, a, c)] + st[aA(st, cel, dir, P, a, c)], 0.0, 1.0);
  }
  f32 rho = s / f32_of_u(P.A);
  f32 nf = cel[1u * P.cells + c];
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  f32 dSpace = 0.0;
  f32 fires0 = clampf((1.0 - omega), 0.0, 1.0) * rho;
  if (fires0 > 0.0) {
    for (u32 a = 0u; a < P.A; a++) {
      st[dA(st, cel, dir, P, a, c)] = st[dA(st, cel, dir, P, a, c)] + fires0 * (0.0) / DEG;
    }
    dSpace = dSpace + fires0 * (1.0);
    f32 df0 = fires0 * (0.0) / DEG;
    for (u32 a = 0u; a < P.A; a++) {
      st[fA(st, cel, dir, P, a, c)] = maxf(0.0, st[fA(st, cel, dir, P, a, c)] + df0);
    }
  }
  cel[2u * P.cells + c] = cel[2u * P.cells + c] + dSpace;
}

//! kernel CREATE3 over cells
kernel void CREATE3(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  u32 c = i;
  if (i >= P.cells) { return; }
  f32 s = 0.0;
  for (u32 a = 0u; a < P.A; a++) {
    s = s + clampf(st[nA(st, cel, dir, P, a, c)], 0.0, 1.0);
  }
  f32 rho = s / f32_of_u(P.A);
  f32 nf = cel[1u * P.cells + c];
  f32 F = 1.0;
  f32 omega = 1.0;
  f32 beta = 0.0;
  f32 DEG = P.DEG;
  f32 xi = 0.6678760955876097;
  f32 eta = 0.45523925418423106;
  f32 hold = 0.5376988813249446;
  f32 mu = 0.42532210393463965;
  f32 dSpace = 0.0;
  f32 fires1 = clampf(pow(((1.0 - rho)), DEG), 0.0, 1.0) * 1.0;
  if (fires1 > 0.0) {
    for (u32 a = 0u; a < P.A; a++) {
      st[dA(st, cel, dir, P, a, c)] = st[dA(st, cel, dir, P, a, c)] + clampf(point1_gate(st, cel, dir, P, clampf(st[nA(st, cel, dir, P, a, c)], 0.0, 1.0), nf), 0.0, 1.0) * 1.0 * (DEG) / DEG;
    }
    dSpace = dSpace + fires1 * (0.0);
    f32 df1 = fires1 * (0.0) / DEG;
    for (u32 a = 0u; a < P.A; a++) {
      st[fA(st, cel, dir, P, a, c)] = maxf(0.0, st[fA(st, cel, dir, P, a, c)] + df1);
    }
  }
  f32 fires2 = clampf(((nf / DEG) * (pow(((1.0 - rho)), DEG))), 0.0, 1.0) * 1.0;
  if (fires2 > 0.0) {
    for (u32 a = 0u; a < P.A; a++) {
      st[dA(st, cel, dir, P, a, c)] = st[dA(st, cel, dir, P, a, c)] + fires2 * (0.0) / DEG;
    }
    dSpace = dSpace + fires2 * (0.0);
    f32 df2 = fires2 * ((-DEG)) / DEG;
    for (u32 a = 0u; a < P.A; a++) {
      st[fA(st, cel, dir, P, a, c)] = maxf(0.0, st[fA(st, cel, dir, P, a, c)] + df2);
    }
  }
  f32 fires3 = clampf((((((xi * hold) + 1.0) - xi)) * (pow(((1.0 - rho)), DEG))), 0.0, 1.0) * 1.0;
  if (fires3 > 0.0) {
    for (u32 a = 0u; a < P.A; a++) {
      st[dA(st, cel, dir, P, a, c)] = st[dA(st, cel, dir, P, a, c)] + fires3 * (0.0) / DEG;
    }
    dSpace = dSpace + fires3 * (1.0);
    f32 df3 = fires3 * (0.0) / DEG;
    for (u32 a = 0u; a < P.A; a++) {
      st[fA(st, cel, dir, P, a, c)] = maxf(0.0, st[fA(st, cel, dir, P, a, c)] + df3);
    }
  }
  f32 fires4 = clampf((((((1.0 - omega)) * ((1.0 - ((((xi * hold) + 1.0) - xi)))))) * (pow(((1.0 - rho)), DEG))), 0.0, 1.0) * 1.0;
  if (fires4 > 0.0) {
    for (u32 a = 0u; a < P.A; a++) {
      st[dA(st, cel, dir, P, a, c)] = st[dA(st, cel, dir, P, a, c)] + fires4 * (0.0) / DEG;
    }
    dSpace = dSpace + fires4 * (DEG);
    f32 df4 = fires4 * (0.0) / DEG;
    for (u32 a = 0u; a < P.A; a++) {
      st[fA(st, cel, dir, P, a, c)] = maxf(0.0, st[fA(st, cel, dir, P, a, c)] + df4);
    }
  }
  f32 fires5 = clampf((((1.0 - ((((xi * hold) + 1.0) - xi)))) * (pow(((1.0 - rho)), DEG))), 0.0, 1.0) * 1.0;
  if (fires5 > 0.0) {
    for (u32 a = 0u; a < P.A; a++) {
      st[dA(st, cel, dir, P, a, c)] = st[dA(st, cel, dir, P, a, c)] + fires5 * (0.0) / DEG;
    }
    dSpace = dSpace + fires5 * (1.0);
    f32 df5 = fires5 * (0.0) / DEG;
    for (u32 a = 0u; a < P.A; a++) {
      st[fA(st, cel, dir, P, a, c)] = maxf(0.0, st[fA(st, cel, dir, P, a, c)] + df5);
    }
  }
  cel[2u * P.cells + c] = cel[2u * P.cells + c] + dSpace;
}

//! kernel TAKE over cells*A
kernel void TAKE(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  if (i >= P.cells * P.A) { return; }
  st[4u * P.cells * P.A + i] = st[4u * P.cells * P.A + i] + st[7u * P.cells * P.A + i];
  st[7u * P.cells * P.A + i] = 0.0;
}

//! kernel TOTAL over cells
kernel void TOTAL(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  u32 c = i;
  if (i >= P.cells) { return; }
  f32 nf = 0.0;
  for (u32 b = 0u; b < P.A; b++) {
    nf = nf + maxf(0.0, st[gA(st, cel, dir, P, b, c)]);
  }
  nf = nf * (P.DEG / f32_of_u(P.A));
  cel[1u * P.cells + c] = nf;
  cel[4u * P.cells + c] = 1.0 / (1.0 + 2.0 * nf);
}

//! kernel LOCATE over cells
kernel void LOCATE(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  u32 c = i;
  if (i >= P.cells) { return; }
  f32 total = 0.0;
  f32 now = 0.0;
  for (u32 b = 0u; b < P.A; b++) {
    i32 h = hopc(st, cel, dir, P, c, b);
    u32 j = opp(st, cel, dir, P, b) * P.cells + u32_of_i(h);
    f32 s = select(0.0, clampf(st[8u * P.cells * P.A + j] * (P.DEG / f32_of_u(P.A)), 0.0, 1.0), h >= 0);
    f32 r = select(0.0, maxf(0.0, (st[3u * P.cells * P.A + j] - st[8u * P.cells * P.A + j]) * (P.DEG / f32_of_u(P.A))), h >= 0);
    total = total + s;
    now = now + r;
  }
  f32 inside = clampf(now, 0.0, 1.0);
  for (u32 b = 0u; b < P.A; b++) {
    i32 h = hopc(st, cel, dir, P, c, b);
    u32 j = opp(st, cel, dir, P, b) * P.cells + u32_of_i(h);
    f32 s = select(0.0, clampf(st[8u * P.cells * P.A + j] * (P.DEG / f32_of_u(P.A)), 0.0, 1.0), h >= 0);
    f32 r = select(0.0, maxf(0.0, (st[3u * P.cells * P.A + j] - st[8u * P.cells * P.A + j]) * (P.DEG / f32_of_u(P.A))), h >= 0);
    st[swA(st, cel, dir, P, b, c)] = select(0.0, inside * r / now, now > 0.0);
  }
  cel[(7u + P.tags) * P.cells + c] = inside;
}

//! kernel LEAD over holes*A
kernel void LEAD(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  if (i >= P.holes * P.A) { return; }
  u32 h = i / P.A;
  u32 a = i % P.A;
  i32 cx = i32_of_f(dir[P.A + h].x);
  i32 cy = i32_of_f(dir[P.A + h].y);
  u32 tag = u32_of_i(i32_of_f(dir[P.A + h].w));
  for (u32 b = 0u; b < P.A; b++) {
    st[lA(st, cel, dir, P, P.holes * P.A + i * P.A + b)] = 0.0;
  }
  if (a == 0u) {
  for (u32 b = 0u; b < P.A; b++) {
    st[lA(st, cel, dir, P, h * P.A + b)] = 0.0;
  }
  }
  if (cx < 0 || cy < 0 || cx >= i32_of_u(P.N) || cy >= i32_of_u(P.N)) { return; }
  u32 c = u32_of_i(cy) * P.N + u32_of_i(cx);
  if (a == 0u) {
  f32 total = 0.0;
  for (u32 b = 0u; b < P.A; b++) {
    total = total + others_fold(st, cel, dir, P, tag, c, b);
  }
  for (u32 b = 0u; b < P.A; b++) {
    st[lA(st, cel, dir, P, h * P.A + b)] = others_fold(st, cel, dir, P, tag, c, b) / maxf(1.0, total);
  }
  }
  i32 nx = cx + i32_of_f(select(-floor(0.5 - dir[a].x), floor(dir[a].x + 0.5), dir[a].x >= 0.0));
  i32 ny = cy + i32_of_f(select(-floor(0.5 - dir[a].y), floor(dir[a].y + 0.5), dir[a].y >= 0.0));
  if (nx < 0 || ny < 0 || nx >= i32_of_u(P.N) || ny >= i32_of_u(P.N)) { return; }
  u32 nc = u32_of_i(ny) * P.N + u32_of_i(nx);
  if (true) {
  f32 total = 0.0;
  for (u32 b = 0u; b < P.A; b++) {
    total = total + others_fold(st, cel, dir, P, tag, nc, b);
  }
  for (u32 b = 0u; b < P.A; b++) {
    st[lA(st, cel, dir, P, P.holes * P.A + i * P.A + b)] = others_fold(st, cel, dir, P, tag, nc, b) / maxf(1.0, total);
  }
  }
}

//! kernel CARRY over cells*A
kernel void CARRY(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  if (i >= P.cells * P.A) { return; }
  u32 a = i / P.cells;
  u32 c = i % P.cells;
  f32 got = 0.0;
  for (u32 q = 0u; q < 4u; q++) {
    i32 src = tap(st, cel, dir, P, c, a, -1.0, q);
    if (src >= 0) {
      f32 sw = tapw(st, cel, dir, P, c, a, -1.0, q);
      got = got + sw * moving(st, cel, dir, P, a, u32_of_i(src)) * cel[4u * P.cells + u32_of_i(src)] * (1.0 - owns(st, cel, dir, P, u32_of_i(src), a));
    }
  }
  for (u32 q = 0u; q < 4u; q++) {
    i32 src2 = tap(st, cel, dir, P, c, a, -2.0, q);
    if (src2 >= 0) {
      f32 sw2 = tapw(st, cel, dir, P, c, a, -2.0, q);
      got = got + sw2 * moving(st, cel, dir, P, a, u32_of_i(src2)) * cel[4u * P.cells + u32_of_i(src2)] * owns(st, cel, dir, P, u32_of_i(src2), a);
      f32 fa = st[gA(st, cel, dir, P, a, u32_of_i(src2))];
      if (fa > 0.0) {
      for (u32 b = 0u; b < P.A; b++) {
        got = got + sw2 * moving(st, cel, dir, P, b, u32_of_i(src2)) * 2.0 * fa * cel[4u * P.cells + u32_of_i(src2)] * (P.DEG / f32_of_u(P.A));
      }
      }
    }
  }
  st[sA(st, cel, dir, P, a, c)] = got;
}

//! kernel FUNNEL over cells*A
kernel void FUNNEL(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  if (i >= P.cells * P.A) { return; }
  u32 a = i / P.cells;
  u32 c = i % P.cells;
  f32 stays = 1.0;
  f32 got = 0.0;
  f32 own = select(0.0, st[swA(st, cel, dir, P, opp(st, cel, dir, P, a), c)], hopc(st, cel, dir, P, c, opp(st, cel, dir, P, a)) >= 0);
  f32 mine_t = cel[(7u + P.tags) * P.cells + c] - own;
  f32 mine_s = select(1.0, 1.0 / mine_t, mine_t > 1.0);
  for (u32 b = 0u; b < P.A; b++) {
    if (b != opp(st, cel, dir, P, a)) {
      i32 h = hopc(st, cel, dir, P, c, b);
      if (h >= 0) { stays = stays - st[swA(st, cel, dir, P, b, c)] * mine_s; }
      i32 q = hopc(st, cel, dir, P, c, opp(st, cel, dir, P, b));
      if (q >= 0) {
        f32 q_own = select(0.0, st[swA(st, cel, dir, P, opp(st, cel, dir, P, a), u32_of_i(q))], hopc(st, cel, dir, P, u32_of_i(q), opp(st, cel, dir, P, a)) >= 0);
        f32 q_t = cel[(7u + P.tags) * P.cells + u32_of_i(q)] - q_own;
        f32 q_s = select(1.0, 1.0 / q_t, q_t > 1.0);
        got = got + st[sA(st, cel, dir, P, a, u32_of_i(q))] * st[swA(st, cel, dir, P, b, u32_of_i(q))] * q_s;
      }
    }
  }
  st[nA(st, cel, dir, P, a, c)] = got + st[sA(st, cel, dir, P, a, c)] * maxf(0.0, stays);
}

//! kernel TAGCARRY over cells*A
kernel void TAGCARRY(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  if (i >= P.cells * P.A) { return; }
  u32 a = i / P.cells;
  u32 c = i % P.cells;
  f32 got = 0.0;
  for (u32 q = 0u; q < 4u; q++) {
    i32 src = tap(st, cel, dir, P, c, a, -1.0, q);
    if (src >= 0) {
      f32 sw = tapw(st, cel, dir, P, c, a, -1.0, q);
      got = got + sw * moving_of(st, cel, dir, P, P.z, a, u32_of_i(src)) * cel[4u * P.cells + u32_of_i(src)] * (1.0 - owns(st, cel, dir, P, u32_of_i(src), a));
    }
  }
  for (u32 q = 0u; q < 4u; q++) {
    i32 src2 = tap(st, cel, dir, P, c, a, -2.0, q);
    if (src2 >= 0) {
      f32 sw2 = tapw(st, cel, dir, P, c, a, -2.0, q);
      got = got + sw2 * moving_of(st, cel, dir, P, P.z, a, u32_of_i(src2)) * cel[4u * P.cells + u32_of_i(src2)] * owns(st, cel, dir, P, u32_of_i(src2), a);
      f32 fa = st[gA(st, cel, dir, P, a, u32_of_i(src2))];
      if (fa > 0.0) {
      for (u32 b = 0u; b < P.A; b++) {
        got = got + sw2 * moving_of(st, cel, dir, P, P.z, b, u32_of_i(src2)) * 2.0 * fa * cel[4u * P.cells + u32_of_i(src2)] * (P.DEG / f32_of_u(P.A));
      }
      }
    }
  }
  st[sA(st, cel, dir, P, a, c)] = got;
}

//! kernel TAGFUNNEL over cells*A
kernel void TAGFUNNEL(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  if (i >= P.cells * P.A) { return; }
  u32 a = i / P.cells;
  u32 c = i % P.cells;
  f32 stays = 1.0;
  f32 got = 0.0;
  f32 own = select(0.0, st[swA(st, cel, dir, P, opp(st, cel, dir, P, a), c)], hopc(st, cel, dir, P, c, opp(st, cel, dir, P, a)) >= 0);
  f32 mine_t = cel[(7u + P.tags) * P.cells + c] - own;
  f32 mine_s = select(1.0, 1.0 / mine_t, mine_t > 1.0);
  for (u32 b = 0u; b < P.A; b++) {
    if (b != opp(st, cel, dir, P, a)) {
      i32 h = hopc(st, cel, dir, P, c, b);
      if (h >= 0) { stays = stays - st[swA(st, cel, dir, P, b, c)] * mine_s; }
      i32 q = hopc(st, cel, dir, P, c, opp(st, cel, dir, P, b));
      if (q >= 0) {
        f32 q_own = select(0.0, st[swA(st, cel, dir, P, opp(st, cel, dir, P, a), u32_of_i(q))], hopc(st, cel, dir, P, u32_of_i(q), opp(st, cel, dir, P, a)) >= 0);
        f32 q_t = cel[(7u + P.tags) * P.cells + u32_of_i(q)] - q_own;
        f32 q_s = select(1.0, 1.0 / q_t, q_t > 1.0);
        got = got + st[sA(st, cel, dir, P, a, u32_of_i(q))] * st[swA(st, cel, dir, P, b, u32_of_i(q))] * q_s;
      }
    }
  }
  st[bA(st, cel, dir, P, P.z, a, c)] = got + st[sA(st, cel, dir, P, a, c)] * maxf(0.0, stays);
}

//! kernel SETTLE over cells*A
kernel void SETTLE(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  if (i >= P.cells * P.A) { return; }
  st[i] = st[i] + st[2u * P.cells * P.A + i];
  for (u32 z = 0u; z < P.tags - 1u; z++) {
    st[(9u + 2u * z) * P.cells * P.A + i] = st[(9u + 2u * z) * P.cells * P.A + i] + st[(10u + 2u * z) * P.cells * P.A + i];
  }
}

//! kernel ARRIVED over cells
kernel void ARRIVED(constant Par& P [[buffer(0)]], device f32* st [[buffer(1)]], device f32* cel [[buffer(2)]], const device float4* dir [[buffer(3)]], u32 i [[thread_position_in_grid]]) {
  u32 c = i;
  if (i >= P.cells) { return; }
  f32 total = 0.0;
  f32 others = 0.0;
  f32 got = 0.0;
  for (u32 a = 0u; a < P.A; a++) {
    total = total + st[nA(st, cel, dir, P, a, c)];
  }
  for (u32 z = 0u; z < P.tags - 1u; z++) {
    got = 0.0;
    for (u32 a = 0u; a < P.A; a++) {
      got = got + st[bA(st, cel, dir, P, z, a, c)];
    }
    others = others + got;
    cel[(8u + z) * P.cells + c] = got * (P.DEG / f32_of_u(P.A));
  }
  cel[7u * P.cells + c] = maxf(0.0, total - others) * (P.DEG / f32_of_u(P.A));
}

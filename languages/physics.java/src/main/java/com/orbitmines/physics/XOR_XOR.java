package com.orbitmines.physics;
// XOR+XOR, 20 ticks
// Boundary += {
//   polarity: -1 | 1
//   charge: -1 | 0 | 1
//   bounced: boolean
// }
//
// G_XOR_XOR: Theory = class {
//   name = "G^XOR+XOR"
//   carried = ["polarity", "charge"]
//
//   rule /M.1 "Annihilation and turning" | σ (x: 1 Edge{active}) => {
//     a := x.initial.ray
//     b := x.terminal.ray
//     if a.polarity == b.polarity {
//       a.bounced = 1
//       b.bounced = 1
//       a.leaving.grow
//     } else {
//       if a.charge + b.charge == 0 {
//         a.deactivate
//         b.deactivate
//         a.behind.leaving.grow if !(a.behind.active)
//         b.behind.leaving.grow if !(b.behind.active)
//         a.vertex.fold(b.vertex)
//       } else {
//         a.bounced = 1
//         b.bounced = 1
//         a.leaving.grow
//       }
//     }
//   }
//
//   rule /c "Movement, steered" | σ (x: Ray{active}) => x.hand(x.bounced == 1 ? x.behind.steps : x.steered.steps)
//
//   rule /t "Refraction" | ν (x: Vertex) => x.trade
//
//   rule /M.2 "Creation" | ν (x: Vertex) => {
//     if x.lights_around {
//       x.unfold
//       closed := x.rays ~ (r => r.joined & !r.active & r.ahead != None)
//       lattice := x.rays ~ (r => !r.joined & !r.active & r.ahead != None)
//       k := closed.length.min(lattice.length)
//       plus := closed.drawn(k)
//       minus := lattice.drawn(k)
//       plus.each.activate
//       plus.each.polarity = 1
//       minus.each.activate
//       minus.each.polarity = -1
//     }
//   }
//
//   rule /S.1 "Emission" (x: 1 Boundary{emits & vertex.source.spare}) => {
//     s := x.vertex.source
//     out := x.ray
//     if out != None {
//       unless out.active {
//         out.activate
//         out.polarity = s.choose("polarity")(x.ray.exit)
//         out.charge = s.choose("charge")(x.ray.exit)
//       }
//       s.momentum = s.momentum - x.ray.along
//     }
//   }
//
//   rule /S.v "Transport" (x: Source{moves}) => x.move
// }
//
public class XOR_XOR {
  static final int P = 108, W = 12, S = 1, WAYS = 12, FINE = 1, seed = 1, ticks = 20;
  static int tick = 0;
  static int[] active = new int[1296];
  static int[] polarity = new int[1296];
  static int[] charge = new int[1296];
  static int[] bounced = new int[1296];
  static int[] trade_of = new int[1296];
  static int[] folds = new int[1296];
  static int[] came = new int[1296];
  static int[] struck = new int[1296];
  static int[] arriving = new int[1296];
  static int[] took = new int[1296];
  static int[] gave = new int[1296];
  static int[] offer = new int[1296];
  static int[] x_n = new int[1296];
  static int[] x_polarity = new int[1296];
  static int[] x_charge = new int[1296];
  static int[] arriving_polarity = new int[1296];
  static int[] put_polarity = new int[1296];
  static int[] wrote_polarity = new int[1296];
  static int[] arriving_charge = new int[1296];
  static int[] put_charge = new int[1296];
  static int[] wrote_charge = new int[1296];
  static int[] arriving_bounced = new int[1296];
  static int[] put_bounced = new int[1296];
  static int[] wrote_bounced = new int[1296];
  static int[] flip_polarity = new int[12];
  static int[] flip_charge = new int[12];
  static int[] there = new int[108];
  static int[] source = new int[108];
  static int[] into = new int[108];
  static int[] density = new int[108];
  static int[] met = new int[108];
  static int[] made = new int[108];
  static int[] made_at = new int[108];
  static int[] grew_n = new int[108];
  static int[] folded_at = new int[108];
  static int[] last = new int[108];
  static int[] newest = new int[108];
  static int[] returning = new int[108];
  static int[] lose = new int[108];
  static int[] best = new int[108];
  static int[] pick = new int[108];
  static int[] landing = new int[108];
  static int[] landing2 = new int[108];
  static int[] body_next = new int[108];
  static int[] body_next_new = new int[108];
  static int[] fired = new int[108];
  static int[] dropped = new int[1296];
  static int[] momentum = new int[3];
  static int[] hold_p = new int[3];
  static int[] was_p = new int[3];
  static int[] owed_p = new int[3];
  static int[] room_s = new int[2];
  static int[] advance = new int[3];
  static int[] turn_p = new int[3];
  static int[] moved = new int[1];
  static int[] stand = new int[1];
  static int[] going = new int[1];
  static int[] blocked = new int[1];
  static int[] against = new int[1];
  static int[] swing = new int[1];
  static int[] on = new int[1];
  static int[] body_head = new int[1];
  static int[] body_size = new int[1];
  static int[] gate = new int[12];
  static int[] across = new int[1296];
  static int[] opposite = new int[1296];
  static int[] unit = new int[36];
  static int[] offset = new int[36];
  static int[] bright = new int[12];
  static int[] mass = new int[1];
  static int[] weighs = new int[1];
  static int[] moves = new int[1];
  static int[] choose_polarity = new int[12];
  static int[] choose_charge = new int[12];

  /** The same draw for the same tick, rule and place, on any machine: nothing is kept between draws. */
  static int mix(int h) { h ^= h >>> 16; h *= 0x85ebca6b; h ^= h >>> 13; h *= 0xc2b2ae35; return h ^ (h >>> 16); }
  static int rnd(int k, int i) { return mix(mix(mix(seed + tick * 0x9e3779b1) + k * 0x85ebca77) ^ (i * 0xc2b2ae3d)) >>> 1; }
  static int mixed(int h, int v) { return mix(h ^ (v * 0x9e3779b1)) >>> 1; }
  /** The whole part of a square root. */
  static int root(int x) { if (x < 2) return x; int a = x, b = x / 2 + 1; while (b < a) { a = b; b = (a + x / a) / 2; } return a; }
  /** Each number is what it differs from the one W before it, and how often that repeats. */
  static void unpacked(int[] out, String[] text) {
    int i = 0;
    for (String t : text) { String[] xs = t.trim().split(" "); for (int k = 0; k + 1 < xs.length; k += 2) { int d = Integer.parseInt(xs[k]), c = Integer.parseInt(xs[k + 1]); for (int j = 0; j < c; j++, i++) out[i] = d + (i >= W ? out[i - W] : 0); } }
  }

  static void begin() {
    for (int s = 0; s < S; s++) {
      on[s] = 1;
    }
  }

  static void rule0() {
    for (int r = 0; r < P * W; r++) {
      int o = across[r];
      if ((o > r)) {
        if (((there[(r / W)] == 1) && (there[(o / W)] == 1))) {
          int flip = (rnd(31, r) % 2);
          int a = ((flip == 0) ? r : o);
          int b = ((flip == 0) ? o : r);
          if (((active[a] > 0) && (active[b] > 0))) {
            if ((polarity[a] == polarity[b])) {
              put_bounced[a] += 1;
              wrote_bounced[a] += 1;
              put_bounced[b] += 1;
              wrote_bounced[b] += 1;
              int v0 = across[a];
              if ((v0 >= 0)) {
                int v1 = (v0 / W);
                if ((there[v1] != 1)) {
                  there[v1] = 2;
                } else {
                  grew_n[v1] += 1;
                  int v2 = v1;
                  for (int i = 0; i < 64; i++) {
                    if ((v2 >= 0)) {
                      density[v2] += 1;
                      v2 = into[v2];
                    }
                  }
                }
              }
            } else {
              if (((charge[a] + charge[b]) == 0)) {
                took[a] += 1;
                took[b] += 1;
                int v3 = opposite[a];
                if (!((active[v3] > 0))) {
                  int v4 = opposite[a];
                  int v5 = across[v4];
                  if ((v5 >= 0)) {
                    int v6 = (v5 / W);
                    if ((there[v6] != 1)) {
                      there[v6] = 2;
                    } else {
                      grew_n[v6] += 1;
                      int v7 = v6;
                      for (int i = 0; i < 64; i++) {
                        if ((v7 >= 0)) {
                          density[v7] += 1;
                          v7 = into[v7];
                        }
                      }
                    }
                  }
                }
                int v8 = opposite[b];
                if (!((active[v8] > 0))) {
                  int v9 = opposite[b];
                  int v10 = across[v9];
                  if ((v10 >= 0)) {
                    int v11 = (v10 / W);
                    if ((there[v11] != 1)) {
                      there[v11] = 2;
                    } else {
                      grew_n[v11] += 1;
                      int v12 = v11;
                      for (int i = 0; i < 64; i++) {
                        if ((v12 >= 0)) {
                          density[v12] += 1;
                          v12 = into[v12];
                        }
                      }
                    }
                  }
                }
                int v13 = (a / W);
                int v14 = (b / W);
                folds[a] += 1;
                struck[a] = (tick + 1);
                met[v13] += 1;
                met[v14] += 1;
                if (((into[v13] < 0) && (into[v14] < 0))) {
                  offer[a] = (1 + rnd(30, r));
                }
              } else {
                put_bounced[a] += 1;
                wrote_bounced[a] += 1;
                put_bounced[b] += 1;
                wrote_bounced[b] += 1;
                int v15 = across[a];
                if ((v15 >= 0)) {
                  int v16 = (v15 / W);
                  if ((there[v16] != 1)) {
                    there[v16] = 2;
                  } else {
                    grew_n[v16] += 1;
                    int v17 = v16;
                    for (int i = 0; i < 64; i++) {
                      if ((v17 >= 0)) {
                        density[v17] += 1;
                        v17 = into[v17];
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  static void rule0_there() {
    for (int n = 0; n < P; n++) {
      if ((there[n] == 2)) {
        there[n] = 1;
      }
    }
  }

  static void rule0_done() {
    for (int r = 0; r < P * W; r++) {
      if (((took[r] > 0) || (gave[r] > 0))) {
        active[r] = ((took[r] > 0) ? 0 : 1);
        took[r] = 0;
        gave[r] = 0;
      }
      if ((wrote_polarity[r] > 0)) {
        polarity[r] = Math.max((-1), Math.min(1, put_polarity[r]));
        put_polarity[r] = 0;
        wrote_polarity[r] = 0;
      }
      if ((wrote_charge[r] > 0)) {
        charge[r] = Math.max((-1), Math.min(1, put_charge[r]));
        put_charge[r] = 0;
        wrote_charge[r] = 0;
      }
      if ((wrote_bounced[r] > 0)) {
        bounced[r] = Math.max(0, Math.min(1, put_bounced[r]));
        put_bounced[r] = 0;
        wrote_bounced[r] = 0;
      }
      if ((active[r] == 0)) {
        polarity[r] = 0;
      }
      if ((active[r] == 0)) {
        charge[r] = 0;
      }
      if ((active[r] == 0)) {
        bounced[r] = 0;
      }
    }
  }

  static void rule0_coin() {
    for (int r = 0; r < P * W; r++) {
      if ((offer[r] > 0)) {
        int u = (r / W);
        int v = (across[r] / W);
        if ((u != v)) {
          best[u] = Math.max(best[u], offer[r]);
          best[v] = Math.max(best[v], offer[r]);
        }
      }
    }
  }

  static void rule0_pick() {
    for (int r = 0; r < P * W; r++) {
      if ((offer[r] > 0)) {
        int u = (r / W);
        int v = (across[r] / W);
        if ((best[u] == offer[r])) {
          pick[u] = Math.max(pick[u], (r + 1));
        }
        if ((best[v] == offer[r])) {
          pick[v] = Math.max(pick[v], (r + 1));
        }
      }
    }
  }

  static void rule0_take() {
    for (int n = 0; n < P; n++) {
      int r = (pick[n] - 1);
      if ((r >= 0)) {
        int u = (r / W);
        int v = (across[r] / W);
        if ((((n == u) && (pick[v] == (r + 1))) && (u != v))) {
          int body = source[v];
          int free = 1;
          if ((body >= 0)) {
            free = 0;
            if ((source[u] != body)) {
              int dd = (r - ((r / W) * W));
              momentum[(body * 3)] -= offset[(dd * 3)];
              momentum[((body * 3) + 1)] -= offset[((dd * 3) + 1)];
              momentum[((body * 3) + 2)] -= offset[((dd * 3) + 2)];
            }
          }
          if ((free == 1)) {
            landing[n] = (v + 1);
          }
        }
      }
    }
  }

  static void rule0_fold() {
    for (int n = 0; n < P; n++) {
      int v = (landing[n] - 1);
      if ((v >= 0)) {
        into[v] = n;
        folded_at[v] = tick;
        density[n] += density[v];
        if ((source[v] >= 0)) {
          source[n] = source[v];
          source[v] = (-1);
        }
      }
    }
  }

  static void rule0_clear() {
    for (int n = 0; n < P; n++) {
      best[n] = 0;
      pick[n] = 0;
      landing[n] = 0;
    }
  }

  static void rule0_offered() {
    for (int r = 0; r < P * W; r++) {
      offer[r] = 0;
    }
  }

  static void rule0_held() {
    for (int n = 0; n < P; n++) {
      last[n] = 0;
      newest[n] = 0;
    }
  }

  static void rule0_newest() {
    for (int n = 0; n < P; n++) {
      int k = into[n];
      if ((k >= 0)) {
        newest[k] = Math.max(newest[k], (folded_at[n] + 1));
      }
    }
  }

  static void rule0_last() {
    for (int n = 0; n < P; n++) {
      int k = into[n];
      if ((k >= 0)) {
        if ((newest[k] == (folded_at[n] + 1))) {
          last[k] = Math.max(last[k], (n + 1));
        }
      }
    }
  }

  static void rule1() {
    for (int r = 0; r < P * W; r++) {
      if ((there[(r / W)] == 1)) {
        if ((active[r] > 0)) {
          int v0 = ((bounced[r] == 1) ? 1 : 0);
          int v1 = opposite[r];
          int v2 = across[v1];
          int v3 = ((v2 >= 0) ? opposite[Math.max(v2, 0)] : (-1));
          int v5 = (r / W);
          int v6 = (r - (v5 * W));
          int v4 = r;
          if ((charge[r] != 0)) {
            int v7 = 0;
            int v8 = 0;
            int v9 = 0;
            for (int v14 = 0; v14 < W; v14++) {
              int v13 = ((v5 * W) + v14);
              if (((v14 != v6) && (active[v13] > 0))) {
                if ((0 == 1)) {
                  v9 = (v9 + (polarity[v13] * 256));
                } else {
                  v7 = (v7 + (polarity[v13] * unit[(v14 * 3)]));
                  v8 = (v8 + (polarity[v13] * unit[((v14 * 3) + 1)]));
                  v9 = (v9 + (polarity[v13] * unit[((v14 * 3) + 2)]));
                }
              }
            }
            int v10 = root((((v7 * v7) + (v8 * v8)) + (v9 * v9)));
            if (((rnd(32, r) % 256) < v10)) {
              int ux = unit[(v6 * 3)];
              int uy = unit[((v6 * 3) + 1)];
              int uz = unit[((v6 * 3) + 2)];
              int cx = (charge[r] * ((uy * v9) - (uz * v8)));
              int cy = (charge[r] * ((uz * v7) - (ux * v9)));
              int cz = (charge[r] * ((ux * v8) - (uy * v7)));
              int v11 = (-100000);
              int v12 = 0;
              int v15 = 0;
              for (int e2 = 0; e2 < W; e2++) {
                int ex = unit[(e2 * 3)];
                int ey = unit[((e2 * 3) + 1)];
                int ez = unit[((e2 * 3) + 2)];
                int over = (((ex * cx) + (ey * cy)) + (ez * cz));
                int along = (((ex * ux) + (ey * uy)) + (ez * uz));
                if ((((e2 != v6) && (over > 0)) && (across[((v5 * W) + e2)] >= 0))) {
                  if (((along > v11) || ((along == v11) && (over > v12)))) {
                    v11 = along;
                    v12 = over;
                    v4 = ((v5 * W) + e2);
                    v15 = 1;
                  } else {
                    if (((along == v11) && (over == v12))) {
                      v15 = (v15 + 1);
                      if (((rnd(33, ((r * W) + e2)) % v15) == 0)) {
                        v4 = ((v5 * W) + e2);
                      }
                    }
                  }
                }
              }
            }
          }
          int v16 = across[v4];
          int v17 = ((v16 >= 0) ? opposite[Math.max(v16, 0)] : (-1));
          int v18 = ((v0 == 1) ? v3 : v17);
          if ((v18 >= 0)) {
            arriving[v18] += active[r];
            came[v18] = Math.max(came[v18], (r + 1));
            arriving_polarity[v18] += polarity[r];
            arriving_charge[v18] += charge[r];
            int v19 = (v18 / W);
            if ((there[v19] != 1)) {
              there[v19] = 2;
            }
          }
        }
      }
    }
  }

  static void rule1_there() {
    for (int n = 0; n < P; n++) {
      if ((there[n] == 2)) {
        there[n] = 1;
      }
    }
  }

  static void rule1_land() {
    for (int r = 0; r < P * W; r++) {
      active[r] = Math.min(arriving[r], 1);
      int an_ = arriving[r];
      int ap_ = arriving_polarity[r];
      int aq_ = arriving_charge[r];
      polarity[r] = ((active[r] > 0) ? Math.max((-1), Math.min(1, arriving_polarity[r])) : 0);
      x_polarity[r] = ((active[r] > 0) ? (arriving_polarity[r] - polarity[r]) : 0);
      arriving_polarity[r] = 0;
      if ((polarity[r] == 0)) {
        active[r] = 0;
      }
      charge[r] = ((active[r] > 0) ? Math.max((-1), Math.min(1, arriving_charge[r])) : 0);
      x_charge[r] = ((active[r] > 0) ? (arriving_charge[r] - charge[r]) : 0);
      arriving_charge[r] = 0;
      bounced[r] = 0;
      x_n[r] = ((x_polarity[r] > 0) ? x_polarity[r] : (0 - x_polarity[r]));
      if ((an_ >= 2)) {
        int pa_ = ((ap_ > 0) ? ap_ : (0 - ap_));
        int qa_ = ((aq_ > 0) ? aq_ : (0 - aq_));
        int m_ = ((pa_ > qa_) ? pa_ : qa_);
        if ((((m_ - pa_) % 2) != 0)) {
          m_ = (m_ + 1);
        }
        if ((m_ == 0)) {
          active[r] = 0;
          polarity[r] = 0;
          charge[r] = 0;
          x_polarity[r] = 0;
          x_charge[r] = 0;
          x_n[r] = 0;
        } else {
          active[r] = 1;
          polarity[r] = ((ap_ > 0) ? 1 : ((ap_ < 0) ? (-1) : (((rnd(4091, r) % 2) == 0) ? 1 : (-1))));
          int cs_ = ((aq_ > 0) ? 1 : ((aq_ < 0) ? (-1) : 0));
          charge[r] = ((qa_ == m_) ? cs_ : (((rnd(4092, r) % 2) == 0) ? cs_ : 0));
          x_polarity[r] = (ap_ - polarity[r]);
          x_charge[r] = (aq_ - charge[r]);
          x_n[r] = (m_ - 1);
        }
      }
      arriving[r] = 0;
    }
  }

  static void rule1_xland() {
    for (int n = 0; n < P; n++) {
      for (int d = 0; d < W; d++) {
        int o = ((n * W) + d);
        if ((x_n[o] > 0)) {
          int pr_ = x_polarity[o];
          int qr_ = x_charge[o];
          int left_ = x_n[o];
          for (int j = 0; j < W; j++) {
            if ((left_ > 0)) {
              int k = 0;
              int to = (-1);
              for (int e = 0; e < W; e++) {
                int t = ((n * W) + e);
                if (((active[t] == 0) && (across[t] >= 0))) {
                  k = (k + 1);
                  if (((rnd((4093 + j), ((o * W) + e)) % k) == 0)) {
                    to = t;
                  }
                }
              }
              if ((to >= 0)) {
                active[to] = 1;
                polarity[to] = ((pr_ < 0) ? (-1) : 1);
                pr_ = (pr_ - polarity[to]);
                charge[to] = ((qr_ > 0) ? 1 : ((qr_ < 0) ? (-1) : 0));
                qr_ = (qr_ - charge[to]);
                left_ = (left_ - 1);
              }
            }
          }
          x_n[o] = left_;
          x_polarity[o] = pr_;
          x_charge[o] = qr_;
        }
      }
    }
  }

  static void rule1_xback() {
    for (int r = 0; r < P * W; r++) {
      int xb_ = across[r];
      if ((xb_ >= 0)) {
        int o = opposite[xb_];
        if (((x_n[o] > 0) && (active[r] == 0))) {
          active[r] = 1;
          polarity[r] = ((x_polarity[o] < 0) ? (-1) : 1);
          x_polarity[o] -= polarity[r];
          charge[r] = ((x_charge[o] > 0) ? 1 : ((x_charge[o] < 0) ? (-1) : 0));
          x_charge[o] -= charge[r];
          x_n[o] -= 1;
        }
      }
    }
  }

  static void rule1_xdrop() {
    for (int r = 0; r < P * W; r++) {
      if ((x_n[r] > 0)) {
        dropped[r] += x_n[r];
      }
    }
  }

  static void rule1_xclear() {
    for (int r = 0; r < P * W; r++) {
      x_n[r] = 0;
      x_polarity[r] = 0;
      x_charge[r] = 0;
    }
  }

  static void rule2() {
    for (int n = 0; n < P; n++) {
      if ((there[n] == 1)) {
        int off = (rnd(60, n) % 33);
        int pick = (rnd(61, n) % 16);
        int st = 1;
        if (((pick % 8) == 0)) {
          st = 1;
        }
        if (((pick % 8) == 1)) {
          st = 4;
        }
        if (((pick % 8) == 2)) {
          st = 7;
        }
        if (((pick % 8) == 3)) {
          st = 10;
        }
        if (((pick % 8) == 4)) {
          st = 14;
        }
        if (((pick % 8) == 5)) {
          st = 17;
        }
        if (((pick % 8) == 6)) {
          st = 20;
        }
        if (((pick % 8) == 7)) {
          st = 25;
        }
        for (int j = 0; j < 33; j++) {
          int k = (((j * st) + off) % 33);
          if ((pick >= 8)) {
            k = ((33 - 1) - k);
          }
          int a = ((n * W) + trade_of[(k * 4)]);
          int b = ((n * W) + trade_of[((k * 4) + 1)]);
          int e = ((n * W) + trade_of[((k * 4) + 2)]);
          int f = ((n * W) + trade_of[((k * 4) + 3)]);
          if (((((active[a] > 0) && (active[b] > 0)) && (active[e] == 0)) && (active[f] == 0))) {
            if (((rnd(59, ((n * 33) + k)) % 2) == 0)) {
              active[a] = 0;
              active[b] = 0;
              active[e] = 1;
              active[f] = 1;
              polarity[e] = polarity[a];
              polarity[f] = polarity[b];
              polarity[a] = 0;
              polarity[b] = 0;
              charge[e] = charge[a];
              charge[f] = charge[b];
              charge[a] = 0;
              charge[b] = 0;
              bounced[e] = bounced[a];
              bounced[f] = bounced[b];
              bounced[a] = 0;
              bounced[b] = 0;
            }
          } else {
            if (((((active[a] == 0) && (active[b] == 0)) && (active[e] > 0)) && (active[f] > 0))) {
              if (((rnd(59, ((n * 33) + k)) % 2) == 0)) {
                active[a] = 1;
                active[b] = 1;
                active[e] = 0;
                active[f] = 0;
                polarity[a] = polarity[e];
                polarity[b] = polarity[f];
                polarity[e] = 0;
                polarity[f] = 0;
                charge[a] = charge[e];
                charge[b] = charge[f];
                charge[e] = 0;
                charge[f] = 0;
                bounced[a] = bounced[e];
                bounced[b] = bounced[f];
                bounced[e] = 0;
                bounced[f] = 0;
              }
            }
          }
        }
      }
    }
  }

  static void rule3() {
    for (int n = 0; n < P; n++) {
      if (((there[n] == 1) && (1 == 1))) {
        int ok = 1;
        int any = 0;
        for (int d = 0; d < W; d++) {
          int r = ((n * W) + d);
          int b = opposite[r];
          if (((active[r] == 0) && (active[b] == 0))) {
            any = 1;
            int q = across[r];
            if (((q >= 0) && (there[(q / W)] == 1))) {
              if ((active[opposite[q]] > 0)) {
                ok = 0;
              }
            }
          }
        }
        if (((ok == 1) && (any == 1))) {
          for (int d = 0; d < W; d++) {
            int r = ((n * W) + d);
            int b = opposite[r];
            if (((active[r] == 0) && (active[b] == 0))) {
              int q = across[r];
              if (((q >= 0) && (there[(q / W)] == 1))) {
                gave[opposite[q]] += 1;
                put_polarity[opposite[q]] += ((((rnd(78, Math.min(r, b)) % 2) == 0) ? 1 : (-1)) * ((r < b) ? 1 : (-1)));
              }
            }
          }
          if ((0 == 0)) {
            for (int v0 = 0; v0 < W; v0++) {
              int v1 = ((n * W) + v0);
              folds[v1] = 0;
            }
            int v2 = ((into[n] < 0) ? (last[n] - 1) : n);
            if ((v2 >= 0)) {
              returning[v2] = 1;
            } else {
              int v3 = (-1);
              for (int v4 = 0; v4 < W; v4++) {
                int v5 = ((n * W) + v4);
                int v6 = across[v5];
                if (((v3 < 0) && (v6 >= 0))) {
                  int v7 = (v6 / W);
                  if ((there[v7] != 1)) {
                    v3 = v7;
                  }
                }
              }
              if ((v3 >= 0)) {
                there[v3] = 2;
              } else {
                density[n] += 1;
              }
            }
            made[n] += 1;
            made_at[n] = (tick + 1);
          }
          fired[n] = 1;
        }
      }
    }
  }

  static void rule3_done() {
    for (int r = 0; r < P * W; r++) {
      if ((gave[r] > 0)) {
        active[r] = 1;
        gave[r] = 0;
        charge[r] = 0;
        bounced[r] = 0;
        polarity[r] = ((put_polarity[r] > 0) ? 1 : ((put_polarity[r] < 0) ? (-1) : (((rnd(79, r) % 2) == 0) ? 1 : (-1))));
        put_polarity[r] = 0;
      }
    }
  }

  static void rule3_hand() {
    for (int n = 0; n < P; n++) {
      if ((fired[n] == 1)) {
        fired[n] = 0;
        int v0 = 0;
        for (int v1 = 0; v1 < W; v1++) {
          int v2 = ((n * W) + v1);
          int v3 = across[v2];
          int v4 = ((v3 >= 0) ? (v3 / W) : (-1));
          if (((((v2 - ((v2 / W) * W)) >= WAYS) && !((active[v2] > 0))) && (v4 >= 0))) {
            v0 = (v0 + 1);
          }
        }
        int v5 = 0;
        for (int v6 = 0; v6 < W; v6++) {
          int v7 = ((n * W) + v6);
          int v8 = across[v7];
          int v9 = ((v8 >= 0) ? (v8 / W) : (-1));
          if (((!(((v7 - ((v7 / W) * W)) >= WAYS)) && !((active[v7] > 0))) && (v9 >= 0))) {
            v5 = (v5 + 1);
          }
        }
        int v10 = Math.min(v0, v5);
        int v11 = 0;
        for (int v12 = 0; v12 < W; v12++) {
          int v13 = ((n * W) + v12);
          int v14 = across[v13];
          int v15 = ((v14 >= 0) ? (v14 / W) : (-1));
          if (((((v13 - ((v13 / W) * W)) >= WAYS) && !((active[v13] > 0))) && (v15 >= 0))) {
            v11 = (v11 + 1);
          }
        }
        int v16 = (rnd(64, n) % Math.max(1, v11));
        int v17 = 0;
        for (int v18 = 0; v18 < W; v18++) {
          int v19 = ((n * W) + v18);
          int v20 = across[v19];
          int v21 = ((v20 >= 0) ? (v20 / W) : (-1));
          if (((!(((v19 - ((v19 / W) * W)) >= WAYS)) && !((active[v19] > 0))) && (v21 >= 0))) {
            v17 = (v17 + 1);
          }
        }
        int v22 = (rnd(65, n) % Math.max(1, v17));
        int v23 = 0;
        for (int v24 = 0; v24 < W; v24++) {
          int v25 = ((n * W) + v24);
          int v26 = across[v25];
          int v27 = ((v26 >= 0) ? (v26 / W) : (-1));
          if (((((v25 - ((v25 / W) * W)) >= WAYS) && !((active[v25] > 0))) && (v27 >= 0))) {
            if (((((v23 - v16) + v11) % Math.max(1, v11)) < v10)) {
              gave[v25] += 1;
            }
            v23 = (v23 + 1);
          }
        }
        int v28 = 0;
        for (int v29 = 0; v29 < W; v29++) {
          int v30 = ((n * W) + v29);
          int v31 = across[v30];
          int v32 = ((v31 >= 0) ? (v31 / W) : (-1));
          if (((((v30 - ((v30 / W) * W)) >= WAYS) && !((active[v30] > 0))) && (v32 >= 0))) {
            if (((((v28 - v16) + v11) % Math.max(1, v11)) < v10)) {
              put_polarity[v30] += 1;
              wrote_polarity[v30] += 1;
            }
            v28 = (v28 + 1);
          }
        }
        int v33 = 0;
        for (int v34 = 0; v34 < W; v34++) {
          int v35 = ((n * W) + v34);
          int v36 = across[v35];
          int v37 = ((v36 >= 0) ? (v36 / W) : (-1));
          if (((!(((v35 - ((v35 / W) * W)) >= WAYS)) && !((active[v35] > 0))) && (v37 >= 0))) {
            if (((((v33 - v22) + v17) % Math.max(1, v17)) < v10)) {
              gave[v35] += 1;
            }
            v33 = (v33 + 1);
          }
        }
        int v38 = (-1);
        int v39 = 0;
        for (int v40 = 0; v40 < W; v40++) {
          int v41 = ((n * W) + v40);
          int v42 = across[v41];
          int v43 = ((v42 >= 0) ? (v42 / W) : (-1));
          if (((!(((v41 - ((v41 / W) * W)) >= WAYS)) && !((active[v41] > 0))) && (v43 >= 0))) {
            if (((((v39 - v22) + v17) % Math.max(1, v17)) < v10)) {
              put_polarity[v41] += v38;
              wrote_polarity[v41] += 1;
            }
            v39 = (v39 + 1);
          }
        }
      }
    }
  }

  static void rule3_handdone() {
    for (int r = 0; r < P * W; r++) {
      if (((took[r] > 0) || (gave[r] > 0))) {
        active[r] = ((took[r] > 0) ? 0 : 1);
        took[r] = 0;
        gave[r] = 0;
      }
      if ((wrote_polarity[r] > 0)) {
        polarity[r] = Math.max((-1), Math.min(1, put_polarity[r]));
        put_polarity[r] = 0;
        wrote_polarity[r] = 0;
      }
      if ((wrote_charge[r] > 0)) {
        charge[r] = Math.max((-1), Math.min(1, put_charge[r]));
        put_charge[r] = 0;
        wrote_charge[r] = 0;
      }
      if ((wrote_bounced[r] > 0)) {
        bounced[r] = Math.max(0, Math.min(1, put_bounced[r]));
        put_bounced[r] = 0;
        wrote_bounced[r] = 0;
      }
    }
  }

  static void rule3_lose() {
    for (int n = 0; n < P; n++) {
      if ((returning[n] == 1)) {
        int k = into[n];
        int on = ((k >= 0) ? 1 : 0);
        for (int i = 0; i < 64; i++) {
          if ((on == 1)) {
            lose[k] += density[n];
            if (((returning[k] == 1) || (into[k] < 0))) {
              on = 0;
            } else {
              k = into[k];
            }
          }
        }
      }
    }
  }

  static void rule3_return() {
    for (int n = 0; n < P; n++) {
      density[n] -= lose[n];
      lose[n] = 0;
      if ((returning[n] == 1)) {
        into[n] = (-1);
        returning[n] = 0;
      }
    }
  }

  static void rule3_held() {
    for (int n = 0; n < P; n++) {
      last[n] = 0;
      newest[n] = 0;
    }
  }

  static void rule3_newest() {
    for (int n = 0; n < P; n++) {
      int k = into[n];
      if ((k >= 0)) {
        newest[k] = Math.max(newest[k], (folded_at[n] + 1));
      }
    }
  }

  static void rule3_last() {
    for (int n = 0; n < P; n++) {
      int k = into[n];
      if ((k >= 0)) {
        if ((newest[k] == (folded_at[n] + 1))) {
          last[k] = Math.max(last[k], (n + 1));
        }
      }
    }
  }

  static void rule3_there() {
    for (int n = 0; n < P; n++) {
      if ((there[n] == 2)) {
        there[n] = 1;
      }
    }
  }

  static void rule4() {
    for (int r = 0; r < P * W; r++) {
      if ((there[(r / W)] == 1)) {
        int v0 = (r / W);
        int v1 = source[v0];
        int v2 = 0;
        if ((v1 >= 0)) {
          if ((((on[v1] > 0) && (gate[(((v1 * W) + r) - (v0 * W))] > 0)) && (rnd(80, r) < bright[(((v1 * W) + r) - (v0 * W))]))) {
            v2 = 1;
          }
        }
        int v3 = (r / W);
        int v4 = source[v3];
        if (((v2 == 1) && ((rnd(81, body_head[Math.max(v4, 0)]) / 2097152) < stand[v4]))) {
          int v5 = (r / W);
          int v6 = source[v5];
          if ((r >= 0)) {
            if (!((active[r] > 0))) {
              gave[r] += 1;
              int v7 = ((v6 >= 0) ? (choose_polarity[((Math.max(v6, 0) * W) + (r - ((r / W) * W)))] * (1 - (2 * flip_polarity[((Math.max(v6, 0) * W) + (r - ((r / W) * W)))]))) : 0);
              put_polarity[r] += v7;
              wrote_polarity[r] += 1;
              int v8 = ((v6 >= 0) ? (choose_charge[((Math.max(v6, 0) * W) + (r - ((r / W) * W)))] * (1 - (2 * flip_charge[((Math.max(v6, 0) * W) + (r - ((r / W) * W)))]))) : 0);
              put_charge[r] += v8;
              wrote_charge[r] += 1;
            }
            int v9 = (r - ((r / W) * W));
            if ((v6 >= 0)) {
              momentum[((v6 * 3) + 0)] -= offset[((v9 * 3) + 0)];
              was_p[((v6 * 3) + 0)] -= offset[((v9 * 3) + 0)];
              momentum[((v6 * 3) + 1)] -= offset[((v9 * 3) + 1)];
              was_p[((v6 * 3) + 1)] -= offset[((v9 * 3) + 1)];
              momentum[((v6 * 3) + 2)] -= offset[((v9 * 3) + 2)];
              was_p[((v6 * 3) + 2)] -= offset[((v9 * 3) + 2)];
            }
          }
        }
      }
    }
  }

  static void rule4_done() {
    for (int r = 0; r < P * W; r++) {
      if (((took[r] > 0) || (gave[r] > 0))) {
        active[r] = ((took[r] > 0) ? 0 : 1);
        took[r] = 0;
        gave[r] = 0;
      }
      if ((wrote_polarity[r] > 0)) {
        polarity[r] = Math.max((-1), Math.min(1, put_polarity[r]));
        put_polarity[r] = 0;
        wrote_polarity[r] = 0;
      }
      if ((wrote_charge[r] > 0)) {
        charge[r] = Math.max((-1), Math.min(1, put_charge[r]));
        put_charge[r] = 0;
        wrote_charge[r] = 0;
      }
      if ((wrote_bounced[r] > 0)) {
        bounced[r] = Math.max(0, Math.min(1, put_bounced[r]));
        put_bounced[r] = 0;
        wrote_bounced[r] = 0;
      }
      if ((active[r] == 0)) {
        polarity[r] = 0;
      }
      if ((active[r] == 0)) {
        charge[r] = 0;
      }
      if ((active[r] == 0)) {
        bounced[r] = 0;
      }
    }
  }

  static void rule5() {
    for (int s = 0; s < S; s++) {
      moved[s] = 0;
      going[s] = 0;
      blocked[s] = 0;
      against[s] = 0;
      swing[s] = 0;
      int k = body_head[s];
      int seen = 0;
      int fired = 0;
      int grew = 0;
      for (int i = 0; i < body_size[s]; i++) {
        if ((k >= 0)) {
          for (int d = 0; d < W; d++) {
            int o = across[((k * W) + d)];
            if ((o >= 0)) {
              int q = (o / W);
              if ((source[q] != s)) {
                seen = (seen + 1);
                if ((made_at[q] == (tick + 1))) {
                  fired = (fired + 1);
                }
                grew = (grew + grew_n[q]);
              }
            }
          }
          k = body_next[k];
        }
      }
      room_s[(s * 2)] = ((room_s[(s * 2)] - (room_s[(s * 2)] / 256)) + ((fired * 4096) / Math.max(1, seen)));
      room_s[((s * 2) + 1)] = ((room_s[((s * 2) + 1)] - (room_s[((s * 2) + 1)] / 256)) + ((grew * 4096) / Math.max(1, seen)));
      int a0 = (((room_s[(s * 2)] / 256) * (room_s[((s * 2) + 1)] / 256)) / (4096 * 3));
      for (int i = 0; i < 3; i++) {
        int kick = (momentum[((s * 3) + i)] - was_p[((s * 3) + i)]);
        hold_p[((s * 3) + i)] = ((hold_p[((s * 3) + i)] - (hold_p[((s * 3) + i)] / 256)) + (Math.max((-64), Math.min(64, kick)) * 4096));
      }
      int hx = Math.max((-26000), Math.min(26000, (hold_p[(s * 3)] / 256)));
      int hy = Math.max((-26000), Math.min(26000, (hold_p[((s * 3) + 1)] / 256)));
      int hz = Math.max((-26000), Math.min(26000, (hold_p[((s * 3) + 2)] / 256)));
      int g = root((((hx * hx) + (hy * hy)) + (hz * hz)));
      int nu = 0;
      if (((g > 0) && (weighs[s] > 0))) {
        int t = ((a0 * 4096) / g);
        int wh = ((weighs[s] / 65536) * (65536 / 65536));
        int wl = (weighs[s] - ((weighs[s] / 65536) * 65536));
        int t8 = (t / 256);
        int r = 2000000000;
        if ((((wh == 0) || (t < (2000000000 / Math.max(1, wh)))) && ((wl == 0) || (t8 < (2000000000 / Math.max(1, wl)))))) {
          r = Math.min(2000000000, (((t * wh) + ((t8 * wl) / (65536 / 256))) + (((t - (t8 * 256)) * (wl / 256)) / (65536 / 256))));
        }
        if ((r < 523000)) {
          nu = (root((4096 * (1024 + r))) - 2048);
        } else {
          nu = ((64 * root((1024 + r))) - 2048);
        }
      }
      for (int i = 0; i < 3; i++) {
        int h = Math.max((-26000), Math.min(26000, (hold_p[((s * 3) + i)] / 256)));
        owed_p[((s * 3) + i)] = ((owed_p[((s * 3) + i)] + ((nu / 4096) * h)) + (((nu - ((nu / 4096) * 4096)) * h) / 4096));
        int whole = 0;
        if ((owed_p[((s * 3) + i)] >= 4096)) {
          whole = (owed_p[((s * 3) + i)] / 4096);
        }
        if ((owed_p[((s * 3) + i)] <= (-4096))) {
          whole = (0 - ((0 - owed_p[((s * 3) + i)]) / 4096));
        }
        momentum[((s * 3) + i)] += whole;
        owed_p[((s * 3) + i)] -= (whole * 4096);
        was_p[((s * 3) + i)] = momentum[((s * 3) + i)];
      }
      if ((moves[s] > 0)) {
        int px = (momentum[(s * 3)] * 65536);
        int py = (momentum[((s * 3) + 1)] * 65536);
        int pz = (momentum[((s * 3) + 2)] * 65536);
        int most = Math.max(Math.max(mass[s], Math.max(px, (0 - px))), Math.max(Math.max(py, (0 - py)), Math.max(pz, (0 - pz))));
        int fine = Math.max(1, (20000 / Math.max(1, most)));
        int cut = Math.max(1, (most / 20000));
        int m = ((mass[s] * fine) / cut);
        px = ((px * fine) / cut);
        py = ((py * fine) / cut);
        pz = ((pz * fine) / cut);
        int size = Math.max(1, root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))));
        stand[s] = ((m * 1024) / size);
        int ix = (((px * 1024) * FINE) / size);
        int iy = (((py * 1024) * FINE) / size);
        int iz = (((pz * 1024) * FINE) / size);
        if ((FINE > 1)) {
          int pace = (1024 * FINE);
          int closest = 0;
          for (int d = 0; d < WAYS; d++) {
            int toward = (((px * offset[(d * 3)]) + (py * offset[((d * 3) + 1)])) + (pz * offset[((d * 3) + 2)]));
            int o2 = (((offset[(d * 3)] * offset[(d * 3)]) + (offset[((d * 3) + 1)] * offset[((d * 3) + 1)])) + (offset[((d * 3) + 2)] * offset[((d * 3) + 2)]));
            if ((toward > 0)) {
              int c = ((toward * 512) / Math.max(1, root((o2 * 1024))));
              int reach = Math.min((1024 * FINE), root((o2 * 1048576)));
              if ((c > closest)) {
                closest = c;
                pace = reach;
              } else {
                if ((c == closest)) {
                  pace = Math.min(pace, reach);
                }
              }
            }
          }
          int il = root((((ix * ix) + (iy * iy)) + (iz * iz)));
          if ((il > pace)) {
            ix = ((ix * pace) / il);
            iy = ((iy * pace) / il);
            iz = ((iz * pace) / il);
          }
        }
        int ax = (advance[(s * 3)] + ix);
        int ay = (advance[((s * 3) + 1)] + iy);
        int az = (advance[((s * 3) + 2)] + iz);
        advance[(s * 3)] = ax;
        advance[((s * 3) + 1)] = ay;
        advance[((s * 3) + 2)] = az;
        most = 0;
        int ties = 0;
        for (int d = 0; d < WAYS; d++) {
          int along = (((ax * offset[(d * 3)]) + (ay * offset[((d * 3) + 1)])) + (az * offset[((d * 3) + 2)]));
          int stepsq = (1024 * (((offset[(d * 3)] * offset[(d * 3)]) + (offset[((d * 3) + 1)] * offset[((d * 3) + 1)])) + (offset[((d * 3) + 2)] * offset[((d * 3) + 2)])));
          int fit = ((2 * along) - stepsq);
          if (((along >= stepsq) && (fit > 0))) {
            if ((fit > most)) {
              most = fit;
              going[s] = (d + 1);
              ties = 1;
            } else {
              if ((fit == most)) {
                ties = (ties + 1);
                if (((rnd(65521, ((body_head[s] * WAYS) + d)) % ties) == 0)) {
                  going[s] = (d + 1);
                }
              }
            }
          }
        }
      }
    }
  }

  static void rule5_room() {
    for (int n = 0; n < P; n++) {
      grew_n[n] = 0;
    }
  }

  static void rule5_claim() {
    for (int n = 0; n < P; n++) {
      int best = 0;
      int top = (-1);
      for (int e = 0; e < W; e++) {
        int q = across[((n * W) + e)];
        if ((q >= 0)) {
          int o = (q / W);
          int s = source[o];
          if ((s >= 0)) {
            if ((going[s] > 0)) {
              int a = across[(((o * W) + going[s]) - 1)];
              if ((a >= 0)) {
                if (((a / W) == n)) {
                  int c = rnd(65519, ((n * W) + e));
                  if ((c > top)) {
                    top = c;
                    best = (s + 1);
                  } else {
                    if ((c == top)) {
                      best = Math.max(best, (s + 1));
                    }
                  }
                }
              }
            }
          }
        }
      }
      landing[n] = best;
    }
  }

  static void rule5_ahead() {
    for (int n = 0; n < P; n++) {
      int s = source[n];
      if ((s >= 0)) {
        if ((going[s] > 0)) {
          int q = across[(((n * W) + going[s]) - 1)];
          int free = 0;
          if ((q >= 0)) {
            int m = (q / W);
            if ((((source[m] < 0) || (source[m] == s)) && (landing[m] == (s + 1)))) {
              free = 1;
            }
            if (((source[m] >= 0) && (source[m] != s))) {
              against[s] = Math.max(against[s], (source[m] + 1));
            }
            int nx = body_next[n];
            int nn = (-1);
            if ((nx >= 0)) {
              int q2 = across[(((nx * W) + going[s]) - 1)];
              if ((q2 >= 0)) {
                nn = (q2 / W);
              }
            }
            if ((free == 1)) {
              body_next_new[m] = nn;
            }
          }
          if ((free == 0)) {
            blocked[s] = 1;
          }
        }
      }
    }
  }

  static void rule5_side() {
    for (int s = 0; s < S; s++) {
      if ((((blocked[s] == 1) && (against[s] > 0)) && (going[s] > 0))) {
        int d = (going[s] - 1);
        int best = 0;
        int pick = 0;
        int ties = 0;
        for (int e = 0; e < WAYS; e++) {
          int sx = (offset[(e * 3)] - offset[(d * 3)]);
          int sy = (offset[((e * 3) + 1)] - offset[((d * 3) + 1)]);
          int sz = (offset[((e * 3) + 2)] - offset[((d * 3) + 2)]);
          if ((((sx != 0) || (sy != 0)) || (sz != 0))) {
            int near = 0;
            for (int f = 0; f < WAYS; f++) {
              if ((((offset[(f * 3)] == sx) && (offset[((f * 3) + 1)] == sy)) && (offset[((f * 3) + 2)] == sz))) {
                near = 1;
              }
            }
            int ss = (((sx * sx) + (sy * sy)) + (sz * sz));
            int es = (((offset[(e * 3)] * sx) + (offset[((e * 3) + 1)] * sy)) + (offset[((e * 3) + 2)] * sz));
            int tx = ((offset[(e * 3)] * ss) - (es * sx));
            int ty = ((offset[((e * 3) + 1)] * ss) - (es * sy));
            int tz = ((offset[((e * 3) + 2)] * ss) - (es * sz));
            int open = 1;
            int k = body_head[s];
            for (int i = 0; i < body_size[s]; i++) {
              if ((k >= 0)) {
                int a = across[((k * W) + e)];
                if ((a < 0)) {
                  open = 0;
                } else {
                  if (((source[(a / W)] >= 0) && (source[(a / W)] != s))) {
                    open = 0;
                  }
                }
                k = body_next[k];
              }
            }
            if ((((near == 1) && (open == 1)) && (((tx != 0) || (ty != 0)) || (tz != 0)))) {
              int fit = (((advance[(s * 3)] * offset[(e * 3)]) + (advance[((s * 3) + 1)] * offset[((e * 3) + 1)])) + (advance[((s * 3) + 2)] * offset[((e * 3) + 2)]));
              if (((pick == 0) || (fit > best))) {
                best = fit;
                pick = (e + 1);
                ties = 1;
              } else {
                if ((fit == best)) {
                  ties = (ties + 1);
                  if (((rnd(65513, ((body_head[s] * WAYS) + e)) % ties) == 0)) {
                    pick = (e + 1);
                  }
                }
              }
            }
          }
        }
        if ((pick > 0)) {
          swing[s] = (d + 1);
          going[s] = pick;
          blocked[s] = 0;
        }
      }
    }
  }

  static void rule5_claim2() {
    for (int n = 0; n < P; n++) {
      int best = 0;
      int top = (-1);
      if ((landing[n] == 0)) {
        for (int e = 0; e < W; e++) {
          int q = across[((n * W) + e)];
          if ((q >= 0)) {
            int o = (q / W);
            int s = source[o];
            if ((s >= 0)) {
              if ((swing[s] > 0)) {
                int a = across[(((o * W) + going[s]) - 1)];
                if ((a >= 0)) {
                  if ((((a / W) == n) && ((source[n] < 0) || (source[n] == s)))) {
                    int c = rnd(65517, ((n * W) + e));
                    if ((c > top)) {
                      top = c;
                      best = (s + 1);
                    } else {
                      if ((c == top)) {
                        best = Math.max(best, (s + 1));
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
      landing2[n] = best;
    }
  }

  static void rule5_ahead2() {
    for (int n = 0; n < P; n++) {
      int s = source[n];
      if ((s >= 0)) {
        if ((swing[s] > 0)) {
          int q = across[(((n * W) + going[s]) - 1)];
          int free = 0;
          if ((q >= 0)) {
            int m = (q / W);
            if ((((source[m] < 0) || (source[m] == s)) && (landing2[m] == (s + 1)))) {
              free = 1;
            }
            int nx = body_next[n];
            int nn = (-1);
            if ((nx >= 0)) {
              int q2 = across[(((nx * W) + going[s]) - 1)];
              if ((q2 >= 0)) {
                nn = (q2 / W);
              }
            }
            if ((free == 1)) {
              body_next_new[m] = nn;
            }
          }
          if ((free == 0)) {
            blocked[s] = 1;
          }
        }
      }
    }
  }

  static void rule5_step() {
    for (int n = 0; n < P; n++) {
      int s = source[n];
      if ((s >= 0)) {
        if (((going[s] > 0) && (blocked[s] == 0))) {
          source[n] = (-1);
        }
      }
    }
  }

  static void rule5_land() {
    for (int n = 0; n < P; n++) {
      int s = (landing[n] - 1);
      if ((s >= 0)) {
        if (((blocked[s] == 0) && (swing[s] == 0))) {
          source[n] = s;
          there[n] = 1;
          body_next[n] = body_next_new[n];
          if ((into[n] >= 0)) {
            returning[n] = 1;
          }
        }
        landing[n] = 0;
      }
      int s2 = (landing2[n] - 1);
      if ((s2 >= 0)) {
        if (((blocked[s2] == 0) && (swing[s2] > 0))) {
          source[n] = s2;
          there[n] = 1;
          body_next[n] = body_next_new[n];
          if ((into[n] >= 0)) {
            returning[n] = 1;
          }
        }
        landing2[n] = 0;
      }
    }
  }

  static void rule5_lose() {
    for (int n = 0; n < P; n++) {
      if ((returning[n] == 1)) {
        int k = into[n];
        int on = ((k >= 0) ? 1 : 0);
        for (int i = 0; i < 64; i++) {
          if ((on == 1)) {
            lose[k] += density[n];
            if (((returning[k] == 1) || (into[k] < 0))) {
              on = 0;
            } else {
              k = into[k];
            }
          }
        }
      }
    }
  }

  static void rule5_return() {
    for (int n = 0; n < P; n++) {
      density[n] -= lose[n];
      lose[n] = 0;
      if ((returning[n] == 1)) {
        into[n] = (-1);
        returning[n] = 0;
      }
    }
  }

  static void rule5_held() {
    for (int n = 0; n < P; n++) {
      last[n] = 0;
      newest[n] = 0;
    }
  }

  static void rule5_newest() {
    for (int n = 0; n < P; n++) {
      int k = into[n];
      if ((k >= 0)) {
        newest[k] = Math.max(newest[k], (folded_at[n] + 1));
      }
    }
  }

  static void rule5_last() {
    for (int n = 0; n < P; n++) {
      int k = into[n];
      if ((k >= 0)) {
        if ((newest[k] == (folded_at[n] + 1))) {
          last[k] = Math.max(last[k], (n + 1));
        }
      }
    }
  }

  static void rule5_moved() {
    for (int s = 0; s < S; s++) {
      if ((blocked[s] == 1)) {
        stand[s] = 1024;
        int reach = 1;
        for (int d = 0; d < WAYS; d++) {
          for (int i = 0; i < 3; i++) {
            reach = Math.max(reach, Math.max(offset[((d * 3) + i)], (0 - offset[((d * 3) + i)])));
          }
        }
        for (int i = 0; i < 3; i++) {
          advance[((s * 3) + i)] = Math.max((0 - (1024 * reach)), Math.min((1024 * reach), advance[((s * 3) + i)]));
        }
      }
      if (((going[s] > 0) && (blocked[s] == 0))) {
        moved[s] = going[s];
        int h = across[(((body_head[s] * W) + going[s]) - 1)];
        if ((h >= 0)) {
          body_head[s] = (h / W);
        }
        for (int i = 0; i < 3; i++) {
          advance[((s * 3) + i)] -= (1024 * offset[(((going[s] - 1) * 3) + i)]);
        }
        if ((swing[s] > 0)) {
          int d = (swing[s] - 1);
          int e = (going[s] - 1);
          int b = (against[s] - 1);
          int sx = (offset[(e * 3)] - offset[(d * 3)]);
          int sy = (offset[((e * 3) + 1)] - offset[((d * 3) + 1)]);
          int sz = (offset[((e * 3) + 2)] - offset[((d * 3) + 2)]);
          int ss = (((sx * sx) + (sy * sy)) + (sz * sz));
          int es = (((offset[(e * 3)] * sx) + (offset[((e * 3) + 1)] * sy)) + (offset[((e * 3) + 2)] * sz));
          int tx = ((offset[(e * 3)] * ss) - (es * sx));
          int ty = ((offset[((e * 3) + 1)] * ss) - (es * sy));
          int tz = ((offset[((e * 3) + 2)] * ss) - (es * sz));
          int tt = (((tx * tx) + (ty * ty)) + (tz * tz));
          int sl = Math.max(1, root((ss * 1048576)));
          int tl = Math.max(1, root((tt * 1048576)));
          int fb = 1024;
          if ((moves[b] > 0)) {
            int tot = (mass[s] + mass[b]);
            int k = (1 + (tot / 2000000));
            fb = ((tot > 0) ? (((mass[b] / k) * 1024) / Math.max(1, (tot / k))) : 512);
          }
          int rx = (((momentum[(s * 3)] * fb) / 1024) - ((momentum[(b * 3)] * (1024 - fb)) / 1024));
          int ry = (((momentum[((s * 3) + 1)] * fb) / 1024) - ((momentum[((b * 3) + 1)] * (1024 - fb)) / 1024));
          int rz = (((momentum[((s * 3) + 2)] * fb) / 1024) - ((momentum[((b * 3) + 2)] * (1024 - fb)) / 1024));
          int ra = (((((rx * sx) + (ry * sy)) + (rz * sz)) * 1024) / sl);
          int rc = (((((rx * tx) + (ry * ty)) + (rz * tz)) * 1024) / tl);
          int rr = (2 * root((((ra * ra) / 4) + ((rc * rc) / 4))));
          int sg = ((rc < 0) ? (-1) : 1);
          int dx = (((((0 - ra) * sx) * 1024) / sl) + (((((sg * rr) - rc) * tx) * 1024) / tl));
          int dy = (((((0 - ra) * sy) * 1024) / sl) + (((((sg * rr) - rc) * ty) * 1024) / tl));
          int dz = (((((0 - ra) * sz) * 1024) / sl) + (((((sg * rr) - rc) * tz) * 1024) / tl));
          turn_p[(s * 3)] += dx;
          turn_p[((s * 3) + 1)] += dy;
          turn_p[((s * 3) + 2)] += dz;
          if ((moves[b] > 0)) {
            turn_p[(b * 3)] -= dx;
            turn_p[((b * 3) + 1)] -= dy;
            turn_p[((b * 3) + 2)] -= dz;
          }
          int av = (((advance[(s * 3)] * sx) + (advance[((s * 3) + 1)] * sy)) + (advance[((s * 3) + 2)] * sz));
          advance[(s * 3)] -= ((av * sx) / ss);
          advance[((s * 3) + 1)] -= ((av * sy) / ss);
          advance[((s * 3) + 2)] -= ((av * sz) / ss);
        }
      }
    }
  }

  static void rule5_turned() {
    for (int s = 0; s < S; s++) {
      for (int i = 0; i < 3; i++) {
        momentum[((s * 3) + i)] += turn_p[((s * 3) + i)];
        was_p[((s * 3) + i)] += turn_p[((s * 3) + i)];
        turn_p[((s * 3) + i)] = 0;
      }
    }
  }

  public static void main(String[] args) {
    unpacked(active, new String[] { "1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 1 2 0 1 -1 1 0 8 -1 3 0 4 1 1 0 3 1 1 0 1 1 1 0 5 -1 1 0 3 -1 1 0 4 1 1 0 2 1 3 -1 1 0 2 -1 1 0 1 1 1 -1 1 0 2 -1 1 0 2 1 1 0 6 1 1 0 3 -1 2 1 1 0 2 1 1 -1 1 0 1 -1 1 0 5 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 2 1 1 0 3 -1 1 0 2 1 1 0 2 -1 1 0 3 -1 2 0 3 -1 1 0 3 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 5 1 1 -1 1 0 1 1 1 -1 1 0 1 -1 1 0 1 1 1 0 3 -1 1 0 1 -1 2 0 3 1 1 -1 1 1 1 0 1 1 1 0 3 1 4 -1 1 0 1 -1 1 0 1 -1 1 0 2 1 1 -1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 5 1 1 0 7 1 2 0 2 -1 1 0 4 1 1 0 1 1 1 -1 2 1 1 0 6 -1 1 0 1 -1 1 0 2 -1 2 0 2 1 1 0 11 -1 1 0 7 1 1 0 4 1 1 0 1 1 1 0 4 -1 1 0 2 1 2 0 1 1 1 0 8 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 1 1 -1 1 0 3 -1 1 0 4 1 1 0 1 -1 1 1 2 0 5 1 1 0 1 -1 2 0 1 -1 2 0 1 1 1 0 9 1 1 0 1 -1 1 1 2 0 1 -1 1 0 5 -1 1 0 2 -1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 1 1 1 0 1 -1 2 0 3 1 2 0 2 1 1 0 1 -1 1 0 2 1 1 0 2 -1 1 0 2 1 1 -1 2 0 3 -1 1 0 2 1 1 0 1 1 1 0 4 1 1 0 5 -1 3 0 3 -1 1 0 4 -1 1 1 2 0 4 1 2 0 1 1 2 0 1 -1 2 1 4 -1 2 0 1 -1 2 1 1 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 1 1 0 2 -1 1 0 4 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 0 3 1 3 0 2 -1 2 1 1 0 4 -1 3 0 1 1 1 0 1 1 1 -1 1 0 2 1 1 0 3 1 1 0 1 -1 1 0 4 1 1 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 1 1 0 5 1 2 0 1 -1 1 0 2 -1 1 0 5 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1 " });
    unpacked(polarity, new String[] { "1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 -1 2 -2 1 -1 1 0 6 -2 1 0 1 1 3 0 4 -1 1 0 3 -1 1 0 1 -1 1 0 5 1 1 0 3 1 1 0 4 -1 1 0 2 -1 3 1 1 0 2 1 1 0 1 -1 1 1 1 0 2 1 1 0 2 -1 1 0 6 -1 1 0 3 1 3 0 2 1 2 0 1 1 1 0 2 2 1 0 2 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 1 -2 1 -1 1 0 1 -2 2 -1 1 0 2 -1 1 0 2 -1 1 0 3 1 2 0 3 1 1 0 3 1 2 0 3 -1 2 0 1 -1 1 0 1 -1 1 0 5 -1 1 1 1 0 1 -1 1 1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 1 1 2 0 3 -1 1 1 1 -1 1 0 1 -1 1 0 3 -1 4 1 1 0 1 1 1 0 1 1 1 0 2 1 2 2 1 1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 4 -2 1 -1 1 0 7 -1 2 0 2 1 1 0 4 -1 1 0 1 -1 1 1 2 -1 1 0 6 1 1 0 1 1 1 0 2 1 2 0 2 -1 1 0 11 1 1 0 7 -1 1 0 4 -1 1 0 1 -1 1 0 4 1 1 0 2 1 2 2 1 1 1 2 1 0 7 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 -1 2 0 3 -1 1 0 4 -1 1 -2 1 1 1 -1 2 0 5 -1 1 0 1 1 2 0 1 1 2 0 1 -1 1 0 9 -1 1 0 1 1 1 -1 2 0 1 1 1 0 5 1 1 0 2 1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 2 -2 1 -1 2 0 3 -1 2 0 2 -1 1 0 1 1 1 0 2 -1 1 0 2 1 1 0 2 -1 1 1 2 0 3 1 1 0 2 -1 1 0 1 -1 1 0 4 -1 1 0 5 1 3 0 3 1 1 0 4 1 1 -1 2 0 4 -1 2 0 1 -1 2 0 1 1 8 0 1 1 3 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 -1 1 -2 1 0 1 -1 1 -2 1 0 3 -1 1 0 3 1 1 0 1 -1 1 0 1 1 1 0 3 -1 3 0 2 1 2 -1 1 0 4 1 3 0 1 -1 1 0 1 -1 1 1 1 0 2 -1 1 0 3 -1 1 0 1 1 1 0 4 -1 1 1 1 0 3 1 1 0 1 -1 1 0 1 1 1 -1 1 0 5 1 2 0 1 1 1 0 2 1 1 0 1 2 1 0 3 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1 " });
    unpacked(charge, new String[] { "1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 1 2 0 1 -1 1 0 8 -1 3 0 4 1 1 0 3 1 1 0 1 1 1 0 5 -1 1 0 3 -1 1 0 4 1 1 0 2 1 3 -1 1 0 2 -1 1 0 1 1 1 -1 1 0 2 -1 1 0 2 1 1 0 6 1 1 0 3 -1 2 1 1 0 2 1 1 -1 1 0 1 -1 1 0 5 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 2 1 1 0 3 -1 1 0 2 1 1 0 2 -1 1 0 3 -1 2 0 3 -1 1 0 3 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 5 1 1 -1 1 0 1 1 1 -1 1 0 1 -1 1 0 1 1 1 0 3 -1 1 0 1 -1 2 0 3 1 1 -1 1 1 1 0 1 1 1 0 3 1 4 -1 1 0 1 -1 1 0 1 -1 1 0 2 1 1 -1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 5 1 1 0 7 1 2 0 2 -1 1 0 4 1 1 0 1 1 1 -1 2 1 1 0 6 -1 1 0 1 -1 1 0 2 -1 2 0 2 1 1 0 11 -1 1 0 7 1 1 0 4 1 1 0 1 1 1 0 4 -1 1 0 2 1 2 0 1 1 1 0 8 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 1 1 -1 1 0 3 -1 1 0 4 1 1 0 1 -1 1 1 2 0 5 1 1 0 1 -1 2 0 1 -1 2 0 1 1 1 0 9 1 1 0 1 -1 1 1 2 0 1 -1 1 0 5 -1 1 0 2 -1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 1 1 1 0 1 -1 2 0 3 1 2 0 2 1 1 0 1 -1 1 0 2 1 1 0 2 -1 1 0 2 1 1 -1 2 0 3 -1 1 0 2 1 1 0 1 1 1 0 4 1 1 0 5 -1 3 0 3 -1 1 0 4 -1 1 1 2 0 4 1 2 0 1 1 2 0 1 -1 2 1 4 -1 2 0 1 -1 2 1 1 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 1 1 0 2 -1 1 0 4 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 0 3 1 3 0 2 -1 2 1 1 0 4 -1 3 0 1 1 1 0 1 1 1 -1 1 0 2 1 1 0 3 1 1 0 1 -1 1 0 4 1 1 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 1 1 0 5 1 2 0 1 -1 1 0 2 -1 1 0 5 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1 " });
    unpacked(trade_of, new String[] { "0 1 3 1 1 1 2 1 0 1 6 1 3 1 4 1 0 1 7 1 3 1 5 1 0 1 5 1 3 2 0 1 3 1 -2 1 4 1 0 1 3 1 -1 1 3 1 0 1 3 1 -3 1 5 1 0 1 2 1 1 2 0 1 1 2 0 3 3 1 -3 1 0 2 3 1 -3 1 1 1 -6 1 -1 1 -4 1 1 1 -4 1 -2 1 -1 1 1 1 -2 1 -1 1 0 2 5 1 0 1 5 1 0 1 3 1 1 1 2 1 0 1 1 1 0 1 1 1 0 2 3 1 -3 1 0 1 1 1 0 1 1 2 -1 2 1 2 -1 2 1 2 -2 1 2 1 -3 1 0 1 1 1 2 1 -1 1 0 1 2 1 -1 1 3 1 1 1 -1 2 1 2 -2 1 0 1 -1 1 1 1 0 1 3 1 -3 1 1 1 -1 1 1 1 -1 1 1 1 2 1 0 1 3 1 1 1 0 2 1 2 4 1 2 3 0 1 2 1 0 1 4 1 0 1 3 1 2 1 -5 1 -11 1 -7 1 -8 1 -6 1 -10 1 -7 1 -9 1 -8 1 -11 1 -9 1 -10 1 0 1152 " });
    unpacked(there, new String[] { "1 12 0 96 " });
    unpacked(source, new String[] { "-1 12 0 31 1 1 0 2 1 2 0 1 1 1 0 5 -1 1 0 2 -1 2 0 2 1 1 0 1 1 1 0 2 1 2 0 4 -1 2 0 1 -1 1 0 3 -1 1 0 1 1 2 0 1 1 1 0 5 -1 1 0 2 -1 2 0 1 -1 1 0 10 " });
    unpacked(into, new String[] { "-1 12 0 96 " });
    unpacked(density, new String[] { "1 12 0 96 " });
    unpacked(body_next, new String[] { "-1 12 0 31 47 1 0 2 48 1 50 1 0 1 62 1 0 5 -47 1 0 2 -48 1 -50 1 0 1 1 1 65 1 0 1 68 1 0 2 69 1 80 1 0 4 -63 1 -65 1 0 1 -68 1 0 2 14 1 -80 1 0 1 84 1 86 1 0 7 -83 1 0 2 -84 1 -86 1 0 12 " });
    unpacked(stand, new String[] { "1024 1 " });
    unpacked(body_head, new String[] { "43 1 " });
    unpacked(body_size, new String[] { "13 1 " });
    unpacked(gate, new String[] { "1 12 " });
    unpacked(across, new String[] { "191 1 1090 1 225 1 44 1 1267 1 402 1 1121 1 256 1 195 1 1094 1 229 1 48 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 -1248 1 48 1 264 1 -1068 1 228 1 -1068 1 228 2 -1284 1 12 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 2 264 1 228 5 12 2 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 1 -1248 1 264 1 228 1 -1068 1 228 1 -1068 1 228 1 12 1 -1284 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 " });
    unpacked(opposite, new String[] { "11 1 10 1 9 1 8 1 7 1 6 1 5 1 4 1 3 1 2 1 1 1 0 1 12 1284 " });
    unpacked(unit, new String[] { "-181 2 0 1 -181 1 0 1 -181 2 0 1 181 1 -181 1 181 1 0 1 181 1 0 1 -181 1 181 1 -181 1 362 1 181 2 -362 1 181 1 0 1 181 2 0 1 181 3 -362 1 181 1 -181 1 362 1 181 1 0 1 -181 1 " });
    unpacked(offset, new String[] { "-1 2 0 1 -1 1 0 1 -1 2 0 1 1 1 -1 1 1 1 0 1 1 1 0 1 -1 1 1 1 -1 1 2 1 1 2 -2 1 1 1 0 1 1 2 0 1 1 3 -2 1 1 1 -1 1 2 1 1 1 0 1 -1 1 " });
    unpacked(bright, new String[] { "1073741824 12 " });
    unpacked(mass, new String[] { "5111808 1 " });
    unpacked(weighs, new String[] { "5111808 1 " });
    unpacked(choose_polarity, new String[] { "1 1 -1 1 1 2 -1 1 1 1 -1 1 1 2 -1 1 1 2 " });
    unpacked(choose_charge, new String[] { "1 12 " });
    for (; tick < ticks; tick++) {
      begin();
      rule0();
      rule0_there();
      rule0_done();
      rule0_coin();
      rule0_pick();
      rule0_take();
      rule0_fold();
      rule0_clear();
      rule0_offered();
      rule0_held();
      rule0_newest();
      rule0_last();
      rule1();
      rule1_there();
      rule1_land();
      rule1_xland();
      rule1_xback();
      rule1_xdrop();
      rule1_xclear();
      rule2();
      rule3();
      rule3_done();
      rule3_hand();
      rule3_handdone();
      rule3_lose();
      rule3_return();
      rule3_held();
      rule3_newest();
      rule3_last();
      rule3_there();
      rule4();
      rule4_done();
      rule5();
      rule5_room();
      rule5_claim();
      rule5_ahead();
      rule5_side();
      rule5_claim2();
      rule5_ahead2();
      rule5_step();
      rule5_land();
      rule5_lose();
      rule5_return();
      rule5_held();
      rule5_newest();
      rule5_last();
      rule5_moved();
      rule5_turned();
    }
    int hash = 0;
    for (int v : active) hash = mixed(hash, v);
    for (int v : folds) hash = mixed(hash, v);
    for (int v : into) hash = mixed(hash, v);
    for (int v : source) hash = mixed(hash, v);
    StringBuilder out = new StringBuilder("{\"ticks\":" + ticks + ",\"hash\":" + hash);
    { long sum = 0; for (int v : active) sum += v; out.append(",\"active\":").append(sum); }
    { long sum = 0; for (int v : folds) sum += v; out.append(",\"folds\":").append(sum); }
    { long sum = 0; for (int v : met) sum += v; out.append(",\"met\":").append(sum); }
    { long sum = 0; for (int v : made) sum += v; out.append(",\"made\":").append(sum); }
    System.out.println(out.append("}"));
  }
}

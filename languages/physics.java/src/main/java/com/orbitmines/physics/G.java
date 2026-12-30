package com.orbitmines.physics;
// G, 20 ticks
// G: Theory = class {
//   name = "G"
//
//   rule /1 "Annihilation" | σ (x: 1 Edge{active}) => {
//     a := x.initial.ray
//     b := x.terminal.ray
//     a.deactivate
//     b.deactivate
//     a.behind.leaving.grow if !(a.behind.active)
//     b.behind.leaving.grow if !(b.behind.active)
//     a.vertex.fold(b.vertex)
//   }
//
//   rule /c "Movement" | σ (x: Ray{active}) => x.hand(x.steps)
//
//   rule /t "Refraction" | ν (x: Vertex) => x.trade
//
//   rule /2 "Creation" | ν (x: Vertex) => x.unfold if x.lights_around
//
//   rule /S.1 "Emission" (x: 1 Boundary{emits & vertex.source.spare}) => {
//     s := x.vertex.source
//     out := x.ray
//     if out != None {
//       unless out.active {
//         out.activate
//       }
//       s.momentum = s.momentum - x.ray.along
//     }
//   }
//
//   rule /S.v "Transport" (x: Source{moves}) => x.move
// }
//
public class G {
  static final int P = 216, W = 24, S = 1, WAYS = 24, FINE = 1, seed = 1, ticks = 20;
  static int tick = 0;
  static int[] active = new int[5184];
  static int[] trade_of = new int[5184];
  static int[] folds = new int[5184];
  static int[] came = new int[5184];
  static int[] struck = new int[5184];
  static int[] arriving = new int[5184];
  static int[] took = new int[5184];
  static int[] gave = new int[5184];
  static int[] offer = new int[5184];
  static int[] x_n = new int[5184];
  static int[] there = new int[216];
  static int[] source = new int[216];
  static int[] into = new int[216];
  static int[] density = new int[216];
  static int[] met = new int[216];
  static int[] made = new int[216];
  static int[] made_at = new int[216];
  static int[] grew_n = new int[216];
  static int[] folded_at = new int[216];
  static int[] last = new int[216];
  static int[] newest = new int[216];
  static int[] returning = new int[216];
  static int[] lose = new int[216];
  static int[] best = new int[216];
  static int[] pick = new int[216];
  static int[] landing = new int[216];
  static int[] landing2 = new int[216];
  static int[] body_next = new int[216];
  static int[] body_next_new = new int[216];
  static int[] dropped = new int[5184];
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
  static int[] gate = new int[24];
  static int[] across = new int[5184];
  static int[] opposite = new int[5184];
  static int[] unit = new int[72];
  static int[] offset = new int[72];
  static int[] bright = new int[24];
  static int[] mass = new int[1];
  static int[] weighs = new int[1];
  static int[] moves = new int[1];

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
            took[a] += 1;
            took[b] += 1;
            int v0 = opposite[a];
            if (!((active[v0] > 0))) {
              int v1 = opposite[a];
              int v2 = across[v1];
              if ((v2 >= 0)) {
                int v3 = (v2 / W);
                if ((there[v3] != 1)) {
                  there[v3] = 2;
                } else {
                  grew_n[v3] += 1;
                  int v4 = v3;
                  for (int i = 0; i < 64; i++) {
                    if ((v4 >= 0)) {
                      density[v4] += 1;
                      v4 = into[v4];
                    }
                  }
                }
              }
            }
            int v5 = opposite[b];
            if (!((active[v5] > 0))) {
              int v6 = opposite[b];
              int v7 = across[v6];
              if ((v7 >= 0)) {
                int v8 = (v7 / W);
                if ((there[v8] != 1)) {
                  there[v8] = 2;
                } else {
                  grew_n[v8] += 1;
                  int v9 = v8;
                  for (int i = 0; i < 64; i++) {
                    if ((v9 >= 0)) {
                      density[v9] += 1;
                      v9 = into[v9];
                    }
                  }
                }
              }
            }
            int v10 = (a / W);
            int v11 = (b / W);
            folds[a] += 1;
            struck[a] = (tick + 1);
            met[v10] += 1;
            met[v11] += 1;
            if (((into[v10] < 0) && (into[v11] < 0))) {
              offer[a] = (1 + rnd(30, r));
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
          int v0 = across[r];
          int v1 = ((v0 >= 0) ? opposite[Math.max(v0, 0)] : (-1));
          if ((v1 >= 0)) {
            arriving[v1] += active[r];
            came[v1] = Math.max(came[v1], (r + 1));
            int v2 = (v1 / W);
            if ((there[v2] != 1)) {
              there[v2] = 2;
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
      int ap_ = 0;
      int aq_ = 0;
      if ((an_ >= 2)) {
        active[r] = 1;
        x_n[r] = (an_ - 1);
      }
      arriving[r] = 0;
    }
  }

  static void rule1_xland() {
    for (int n = 0; n < P; n++) {
      for (int d = 0; d < W; d++) {
        int o = ((n * W) + d);
        if ((x_n[o] > 0)) {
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
                left_ = (left_ - 1);
              }
            }
          }
          x_n[o] = left_;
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
    }
  }

  static void rule2() {
    for (int n = 0; n < P; n++) {
      if ((there[n] == 1)) {
        int off = (rnd(60, n) % 531);
        int pick = (rnd(61, n) % 16);
        int st = 1;
        if (((pick % 8) == 0)) {
          st = 1;
        }
        if (((pick % 8) == 1)) {
          st = 67;
        }
        if (((pick % 8) == 2)) {
          st = 133;
        }
        if (((pick % 8) == 3)) {
          st = 197;
        }
        if (((pick % 8) == 4)) {
          st = 263;
        }
        if (((pick % 8) == 5)) {
          st = 329;
        }
        if (((pick % 8) == 6)) {
          st = 394;
        }
        if (((pick % 8) == 7)) {
          st = 460;
        }
        for (int j = 0; j < 531; j++) {
          int k = (((j * st) + off) % 531);
          if ((pick >= 8)) {
            k = ((531 - 1) - k);
          }
          int a = ((n * W) + trade_of[(k * 4)]);
          int b = ((n * W) + trade_of[((k * 4) + 1)]);
          int e = ((n * W) + trade_of[((k * 4) + 2)]);
          int f = ((n * W) + trade_of[((k * 4) + 3)]);
          if (((((active[a] > 0) && (active[b] > 0)) && (active[e] == 0)) && (active[f] == 0))) {
            if (((rnd(59, ((n * 531) + k)) % 2) == 0)) {
              active[a] = 0;
              active[b] = 0;
              active[e] = 1;
              active[f] = 1;
            }
          } else {
            if (((((active[a] == 0) && (active[b] == 0)) && (active[e] > 0)) && (active[f] > 0))) {
              if (((rnd(59, ((n * 531) + k)) % 2) == 0)) {
                active[a] = 1;
                active[b] = 1;
                active[e] = 0;
                active[f] = 0;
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
        }
      }
    }
  }

  static void rule3_done() {
    for (int r = 0; r < P * W; r++) {
      if ((gave[r] > 0)) {
        active[r] = 1;
        gave[r] = 0;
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
            }
            int v7 = (r - ((r / W) * W));
            if ((v6 >= 0)) {
              momentum[((v6 * 3) + 0)] -= offset[((v7 * 3) + 0)];
              was_p[((v6 * 3) + 0)] -= offset[((v7 * 3) + 0)];
              momentum[((v6 * 3) + 1)] -= offset[((v7 * 3) + 1)];
              was_p[((v6 * 3) + 1)] -= offset[((v7 * 3) + 1)];
              momentum[((v6 * 3) + 2)] -= offset[((v7 * 3) + 2)];
              was_p[((v6 * 3) + 2)] -= offset[((v7 * 3) + 2)];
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
    unpacked(active, new String[] { "1 1 0 1 1 2 0 6 1 5 0 1 1 2 0 3 1 2 0 1 -1 1 0 1 -1 1 0 1 1 1 0 5 -1 1 0 1 -1 1 0 2 1 1 -1 2 0 3 -1 2 1 1 0 3 -1 2 0 3 1 1 0 3 1 1 -1 1 0 1 -1 1 0 10 1 1 0 2 1 1 0 3 1 2 -1 2 0 1 -1 1 0 1 1 1 0 4 1 2 0 3 -1 1 0 1 1 1 -1 1 1 1 0 1 -1 1 0 1 -1 1 0 1 1 1 0 2 1 1 -1 1 0 5 -1 2 0 2 1 1 0 1 -1 1 1 1 0 2 1 1 -1 1 0 2 -1 1 0 2 -1 1 0 3 1 1 0 1 -1 1 0 4 -1 1 0 1 1 1 -1 2 0 1 -1 1 0 5 1 1 0 1 1 1 0 1 1 1 -1 1 0 4 1 1 0 2 1 1 0 11 1 1 -1 1 0 1 -1 1 0 1 1 1 0 3 -1 1 1 1 0 2 -1 1 1 2 0 4 1 1 0 2 -1 2 1 2 0 2 -1 1 0 1 1 2 0 1 -1 1 1 1 0 2 -1 2 0 2 1 1 0 1 -1 1 0 1 1 1 0 2 -1 2 0 1 1 1 0 1 1 1 0 2 1 1 0 1 -1 1 0 1 1 2 0 3 -1 1 0 1 1 2 0 2 1 2 0 2 -1 1 1 1 -1 3 0 1 1 1 0 1 -1 3 0 5 -1 3 0 1 -1 2 1 2 0 3 1 1 0 1 -1 2 0 2 1 1 0 1 1 2 0 4 1 1 0 4 -1 2 0 1 -1 1 0 1 -1 1 1 1 0 1 1 1 0 1 1 1 -1 1 0 1 -1 1 0 1 1 3 0 1 -1 1 0 5 1 1 0 1 1 1 0 2 -1 1 0 8 -1 2 0 4 1 1 0 3 -1 1 0 2 1 3 0 1 -1 1 1 1 0 3 1 1 -1 1 0 2 -1 1 0 3 -1 1 0 1 1 2 0 2 -1 4 1 2 -1 1 0 2 1 1 0 1 1 2 0 3 1 1 0 3 -1 2 1 1 0 9 1 1 -1 2 0 1 -1 1 0 2 1 1 -1 1 0 1 1 3 0 1 -1 1 1 1 0 2 1 1 0 4 -1 1 0 3 -1 1 0 3 -1 1 0 3 -1 2 0 3 1 1 0 3 -1 2 0 1 1 1 -1 1 0 9 -1 1 1 2 0 2 -1 2 0 1 -1 1 0 1 1 2 0 7 1 1 0 1 1 1 0 2 1 1 0 1 -1 1 0 7 -1 2 0 1 -1 1 0 2 1 1 0 2 -1 1 0 1 -1 1 0 2 -1 2 0 6 1 2 0 2 1 1 0 3 -1 1 1 1 0 1 1 1 0 7 1 5 -1 2 1 1 0 1 -1 1 0 1 1 1 0 4 -1 1 0 2 1 1 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 2 -1 1 0 1 1 2 -1 1 0 2 -1 1 0 2 1 1 0 1 -1 1 0 5 -1 1 0 2 1 2 0 2 1 1 0 1 -1 1 0 1 1 2 0 2 1 1 -1 1 1 1 0 3 1 1 0 1 1 3 -1 3 1 1 0 5 -1 2 1 1 0 1 -1 1 1 1 0 3 1 1 0 2 -1 3 0 3 -1 1 0 1 -1 2 0 5 1 1 0 2 -1 1 1 1 0 10 1 1 0 1 1 1 0 3 1 1 0 1 -1 2 0 1 -1 1 1 1 0 2 -1 2 0 6 1 1 0 3 1 1 0 2 -1 1 0 2 1 1 0 2 -1 2 0 3 1 1 0 3 1 1 0 1 -1 2 0 1 -1 1 0 3 1 2 0 1 -1 1 0 7 -1 1 1 1 0 9 1 1 0 4 1 1 0 1 1 1 0 5 1 1 -1 1 0 1 1 1 -1 1 0 2 1 1 0 2 -1 2 0 1 -1 2 0 1 -1 1 0 1 -1 1 0 5 -1 1 0 2 -1 1 0 5 1 1 0 3 1 1 0 3 1 1 0 2 1 1 0 2 1 1 0 3 1 1 0 5 -1 1 1 1 0 2 -1 1 1 1 0 2 -1 1 0 2 -1 1 0 2 -1 1 1 2 0 1 -1 1 1 3 0 1 1 1 0 1 -1 1 0 3 -1 1 0 3 1 3 0 3 -1 2 0 4 -1 2 0 1 1 1 0 3 1 2 0 3 -1 3 0 2 1 1 0 2 1 1 0 1 -1 2 1 1 0 1 -1 2 0 1 1 1 0 3 1 1 0 7 -1 1 1 2 -1 1 0 3 -1 1 1 2 0 3 1 1 -1 3 1 1 0 3 1 1 0 1 1 1 0 1 -1 2 0 7 1 2 -1 2 0 1 1 1 0 1 -1 1 0 2 1 1 0 1 1 1 0 7 1 2 0 3 -1 1 0 4 1 1 0 1 1 2 -1 3 0 1 1 3 0 3 -1 2 0 1 -1 2 0 3 1 1 0 1 -1 1 0 2 -1 1 1 3 -1 4 0 5 -1 1 1 2 0 4 -1 1 1 1 0 1 -1 1 0 1 -1 3 0 3 1 2 0 6 -1 1 0 2 1 1 -1 1 0 2 1 2 0 2 1 1 0 3 1 1 0 1 -1 1 0 2 1 1 0 1 1 1 0 1 1 1 0 3 1 2 -1 3 1 2 -1 1 1 2 0 1 -1 2 1 2 0 3 -1 3 0 3 -1 1 0 2 1 2 -1 2 0 1 -1 1 0 2 1 1 0 1 -1 2 1 1 -1 1 0 9 1 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 3 1 1 -1 1 0 8 1 1 -1 2 0 4 1 2 0 1 -1 2 0 1 1 1 -1 1 0 7 1 1 -1 1 0 4 1 1 0 1 -1 2 0 4 1 1 -1 1 0 1 1 1 0 8 -1 1 1 1 0 1 1 1 -1 1 0 2 1 1 0 4 -1 1 0 8 1 1 -1 1 0 1 1 1 -1 1 0 1 -1 1 1 3 0 8 -1 1 1 1 0 4 -1 1 1 2 0 1 1 1 0 1 1 1 0 1 -1 4 1 1 0 2 1 1 0 7 1 1 0 2 -1 3 0 2 -1 1 0 7 -1 1 0 3 -1 1 0 7 1 1 0 2 -1 1 1 1 0 4 -1 1 1 2 0 1 1 1 0 1 1 1 0 2 1 2 -1 1 1 1 -1 1 1 1 -1 1 0 2 1 1 -1 1 1 2 0 2 1 1 0 2 1 1 -1 1 0 1 -1 1 0 4 1 1 ",
      "-1 1 0 1 -1 1 0 1 1 1 0 1 -1 1 0 2 -1 1 0 2 -1 3 0 5 1 1 -1 2 0 1 1 2 0 1 1 1 -1 1 0 1 1 1 0 1 -1 1 0 1 1 1 0 4 -1 1 0 4 -1 1 0 2 -1 2 0 1 1 1 -1 1 0 1 1 1 -1 1 1 2 0 1 -1 1 0 3 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 1 -1 1 0 1 -1 1 0 1 1 1 0 4 -1 1 0 2 1 1 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 5 -1 1 0 1 1 1 0 1 1 2 0 1 1 2 -1 2 0 2 1 1 -1 1 0 5 1 2 0 3 -1 2 0 1 -1 2 0 1 -1 1 0 4 -1 2 0 4 -1 1 0 1 -1 2 0 6 1 1 0 3 -1 1 0 6 1 1 0 3 -1 1 0 5 1 1 0 2 -1 1 0 3 1 1 0 1 1 2 0 2 1 1 -1 1 0 5 1 1 0 3 -1 1 0 6 -1 1 0 1 -1 2 0 3 1 3 0 2 1 1 -1 1 0 2 1 1 0 3 1 1 0 2 1 1 0 4 1 1 0 2 -1 1 0 1 -1 1 0 2 -1 1 0 1 1 1 0 1 -1 1 1 1 0 2 -1 1 0 2 -1 1 0 1 1 1 0 2 -1 1 0 1 -1 1 0 1 -1 1 0 2 1 1 0 4 1 1 -1 1 0 7 -1 1 0 6 1 1 0 2 -1 1 0 4 -1 1 0 11 1 2 0 1 1 1 -1 1 1 1 0 2 1 1 0 1 -1 1 0 2 1 2 0 12 -1 1 0 1 -1 1 1 1 0 2 1 1 0 1 1 1 0 1 -1 2 0 3 1 1 0 6 -1 1 0 7 -1 1 0 1 -1 1 0 1 1 1 0 4 -1 1 0 3 1 1 0 1 -1 1 0 1 1 1 0 5 -1 1 0 1 1 2 0 4 1 2 0 1 1 2 0 2 1 1 0 2 -1 1 1 1 0 1 1 1 -1 1 0 3 -1 1 0 2 -1 1 0 3 -1 1 0 1 -1 2 0 1 -1 2 1 1 0 1 1 1 -1 1 0 1 -1 1 1 1 0 2 1 1 0 1 -1 1 0 4 -1 1 0 3 1 1 0 1 1 1 0 1 -1 1 0 1 -1 1 0 1 1 1 0 1 -1 1 0 2 -1 1 0 3 1 1 0 5 1 1 -1 1 0 1 -1 1 0 6 1 1 0 1 1 1 0 1 1 1 0 3 -1 1 0 1 1 3 0 3 1 1 0 6 -1 2 0 3 -1 1 1 2 0 3 -1 3 1 1 -1 1 0 1 -1 1 1 1 0 4 1 1 0 2 1 1 -1 1 0 2 -1 1 0 2 1 2 0 1 1 2 0 9 -1 1 1 2 0 5 -1 1 0 2 -1 1 1 1 -1 2 0 4 -1 1 0 1 1 2 0 2 -1 3 0 2 1 1 0 3 -1 1 0 1 -1 1 0 2 -1 1 0 1 1 3 0 1 -1 2 0 2 1 1 0 1 1 2 0 7 1 1 0 5 -1 2 0 2 1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 1 1 0 3 1 1 -1 1 1 1 0 1 1 2 -1 1 0 4 -1 1 0 3 1 1 0 3 -1 1 0 1 1 2 0 1 -1 1 0 1 -1 1 1 1 -1 1 0 4 1 1 0 4 1 1 -1 1 0 1 1 1 0 1 1 1 -1 1 0 9 1 3 -1 1 0 3 1 1 -1 1 1 1 0 2 -1 2 1 1 -1 2 0 2 1 1 0 2 1 1 -1 1 0 1 -1 1 0 1 1 1 0 7 -1 1 0 1 1 1 -1 1 0 4 -1 1 0 1 -1 2 0 3 -1 1 0 1 1 1 0 2 -1 1 0 1 -1 1 0 3 -1 1 0 10 -1 1 0 2 -1 2 0 55 1 1 0 5 1 1 0 4 1 1 0 4 1 1 0 5 1 1 0 1 -1 1 0 3 1 2 -1 1 0 2 1 1 0 2 1 1 0 4 1 1 0 1 1 1 0 3 1 3 0 5 1 1 0 1 -1 1 1 1 -1 2 0 1 1 2 -1 2 0 1 -1 1 0 2 -1 4 0 2 -1 2 0 1 -1 1 0 2 -1 1 0 3 -1 2 0 64 1 2 0 1 1 2 0 4 1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 1 1 1 0 1 -1 2 0 1 -1 1 0 5 -1 2 0 2 -1 1 1 1 -1 1 0 4 -1 1 0 1 -1 1 1 1 0 3 1 1 -1 1 0 9 -1 1 0 8 -1 1 0 3 -1 1 0 59 1 1 0 2 1 1 0 2 1 1 0 9 1 1 0 3 1 1 0 1 1 2 -1 1 0 1 1 1 -1 1 1 1 0 5 1 1 0 2 1 2 0 1 -1 1 1 2 0 1 -1 1 0 4 1 1 -1 1 1 1 0 2 -1 1 1 1 0 2 -1 1 0 2 -1 2 0 4 1 2 0 1 -1 1 0 2 -1 1 0 1 -1 1 0 3 -1 1 0 4 1 1 0 3 1 1 -1 2 0 1 -1 1 0 2 -1 1 0 6 1 2 0 2 1 1 0 1 -1 1 0 2 1 1 -1 1 0 1 1 1 -1 1 0 9 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 1 1 2 -1 1 1 1 0 2 1 1 0 3 1 1 0 1 -1 2 0 1 -1 1 1 1 0 1 1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 5 -1 1 0 1 1 1 0 3 -1 1 1 1 -1 2 1 3 0 2 -1 1 0 1 -1 1 0 1 1 1 -1 1 0 2 1 1 0 1 1 1 -1 1 0 1 1 1 0 2 -1 1 0 2 -1 1 0 2 1 1 -1 1 0 3 -1 1 0 1 1 1 0 4 -1 1 1 1 0 1 -1 1 0 1 1 1 0 2 1 1 0 3 -1 1 0 2 1 2 0 3 1 1 0 3 1 1 -1 1 0 2 1 1 -1 1 1 2 0 2 -1 2 0 1 1 1 0 1 -1 2 0 1 -1 1 0 2 1 1 -1 1 0 1 -1 1 0 2 1 1 -1 1 0 1 -1 3 0 4 -1 1 1 2 0 3 -1 1 0 1 -1 1 0 5 -1 1 0 10 -1 2 0 2 1 1 0 4 1 1 0 4 1 1 0 1 1 1 0 8 1 1 0 1 1 1 ",
      "-1 1 0 1 -1 1 1 1 0 2 1 1 0 2 1 1 -1 1 0 1 -1 1 1 3 0 2 1 2 0 1 -1 1 1 1 -1 1 0 4 1 1 -1 1 0 3 -1 1 1 1 0 4 -1 1 1 2 -1 2 0 3 1 1 0 1 1 2 -1 2 0 1 -1 1 0 3 -1 1 0 1 1 1 -1 2 0 1 -1 1 0 2 1 1 0 1 1 1 0 1 -1 1 1 1 0 1 -1 1 0 1 1 1 0 5 1 1 0 6 -1 1 1 1 -1 1 0 1 -1 1 0 5 1 1 0 2 1 2 0 2 -1 1 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 0 2 -1 1 0 2 -1 1 1 1 -1 2 1 1 -1 2 1 2 0 1 1 1 -1 2 0 8 1 1 0 1 -1 1 0 1 -1 1 0 2 -1 1 1 2 -1 2 0 3 1 1 0 1 -1 1 0 1 1 2 -1 1 0 2 -1 1 0 7 -1 2 0 3 -1 1 0 1 -1 1 0 3 -1 2 0 52 1 2 0 1 1 1 0 1 1 3 0 1 1 3 0 2 1 4 0 4 1 1 0 1 -1 2 0 1 -1 1 1 1 0 1 -1 2 0 2 -1 1 0 1 1 1 0 4 -1 1 0 7 1 3 -1 1 0 4 -1 1 0 4 -1 1 0 1 -1 1 0 3 1 1 0 4 -1 3 0 1 -1 1 0 5 -1 2 0 2 -1 1 0 4 -1 1 0 1 -1 1 0 48 1 2 0 7 1 3 0 3 1 1 0 4 1 1 0 2 1 1 0 1 -1 1 0 3 1 2 0 2 -1 1 0 1 -1 1 0 2 1 1 -1 1 1 1 0 6 -1 2 0 4 -1 1 0 1 1 1 0 2 -1 1 1 1 0 1 1 1 0 2 -1 1 1 1 0 2 -1 1 0 1 1 1 0 7 -1 2 0 3 -1 1 0 1 -1 2 0 2 -1 1 0 4 -1 1 0 49 1 1 0 2 1 2 0 1 1 3 0 2 1 1 0 2 1 1 0 3 1 2 0 2 1 2 -1 1 1 2 -1 2 0 2 -1 2 0 2 -1 1 1 1 0 1 -1 1 1 2 0 1 -1 1 0 1 1 1 0 1 -1 1 0 1 1 1 0 5 -1 1 0 2 1 1 0 2 -1 1 1 1 0 1 -1 1 0 3 -1 1 0 1 1 1 0 2 -1 2 0 1 1 2 0 1 1 2 0 1 -1 1 1 2 0 1 -1 1 0 1 1 1 -1 1 1 1 0 1 1 1 0 1 -1 1 1 1 -1 1 0 2 -1 1 0 3 -1 2 0 2 -1 2 1 1 0 2 -1 1 0 2 1 1 0 1 -1 1 1 1 0 5 -1 1 0 3 1 1 0 9 -1 3 0 1 -1 1 0 3 1 2 0 1 -1 1 0 3 1 1 0 2 1 1 -1 1 0 5 1 1 0 1 1 2 -1 1 1 1 0 3 1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 3 1 1 0 2 1 1 -1 1 0 1 -1 2 0 1 -1 1 0 1 -1 2 0 1 1 1 -1 1 0 1 1 3 0 1 -1 1 0 3 1 1 0 1 -1 1 0 2 1 3 0 2 1 1 0 1 -1 2 1 1 0 1 -1 2 0 1 -1 1 0 3 -1 2 0 5 -1 2 0 1 1 1 -1 1 0 1 1 1 0 3 1 1 0 1 -1 1 1 2 0 5 1 1 0 1 1 1 -1 1 0 2 1 1 -1 1 1 1 0 1 -1 1 0 1 -1 1 0 2 1 1 0 1 -1 2 1 3 0 2 -1 1 0 1 -1 1 0 3 -1 1 1 1 0 2 1 1 0 2 1 1 0 1 -1 1 0 1 1 1 0 1 -1 3 0 4 1 2 0 1 1 1 0 1 -1 1 0 2 -1 1 0 1 1 1 -1 2 1 2 0 1 1 1 0 3 1 1 0 4 -1 1 0 1 -1 1 1 1 0 3 1 2 -1 1 1 2 -1 1 0 1 -1 2 0 2 1 1 -1 1 0 1 1 1 0 1 -1 1 0 1 1 1 0 3 -1 1 0 1 -1 2 1 1 -1 2 0 1 -1 1 0 3 1 1 -1 1 0 2 -1 1 0 4 1 1 0 2 1 1 0 1 1 1 0 1 -1 1 0 7 -1 1 0 3 1 2 0 2 -1 2 0 2 -1 1 1 1 -1 1 0 2 1 1 0 1 1 1 0 2 1 3 0 3 -1 2 1 1 0 1 1 2 -1 1 0 2 -1 1 0 1 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 2 0 1 1 1 0 5 1 1 -1 1 0 1 1 1 0 4 -1 1 0 1 1 1 0 2 -1 1 1 1 0 1 1 1 -1 2 1 1 0 3 -1 2 0 1 -1 2 0 1 1 2 0 1 1 1 0 1 -1 1 1 1 0 1 1 1 0 2 -1 1 0 6 1 2 0 2 1 1 0 1 -1 2 0 1 -1 1 0 2 -1 1 0 1 -1 2 0 4 -1 1 0 3 -1 2 0 2 -1 1 0 55 1 1 0 18 1 2 0 4 1 1 0 3 1 1 0 1 1 1 0 1 1 2 0 11 1 2 -1 1 0 6 -1 1 1 1 -1 2 0 1 1 1 0 6 -1 2 0 1 -1 2 0 1 -1 1 0 3 -1 1 0 2 -1 1 0 3 -1 1 0 52 1 1 0 5 1 1 0 2 1 1 0 4 1 1 0 6 1 3 -1 1 0 1 1 1 0 1 1 2 -1 1 1 1 0 1 -1 1 1 1 0 1 1 1 0 4 1 1 0 3 -1 2 0 1 1 2 -1 1 1 1 0 2 1 1 -1 1 1 1 0 1 -1 1 0 1 -1 1 1 1 0 3 -1 1 0 2 1 1 0 3 -1 2 0 1 -1 4 0 1 -1 1 0 4 -1 2 0 5 -1 1 0 2 -1 1 0 49 1 1 0 3 1 1 0 1 1 2 0 3 1 1 0 1 1 1 0 4 1 1 0 4 1 1 -1 1 0 1 1 1 0 1 -1 1 1 1 -1 1 0 3 1 1 -1 1 1 1 -1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 1 1 -1 1 0 3 1 1 -1 1 1 2 -1 1 0 1 -1 1 1 1 0 3 -1 2 0 1 1 1 -1 1 0 7 -1 2 0 2 -1 1 0 1 1 1 0 1 -1 1 0 1 1 1 0 6 1 1 0 5 1 1 0 1 1 1 ",
      "0 1 -1 1 0 2 -1 1 1 1 0 2 -1 1 0 4 -1 1 0 1 -1 1 0 2 -1 1 0 1 1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 6 1 1 0 4 1 1 0 2 -1 3 0 2 -1 1 0 2 -1 1 0 1 1 1 0 3 1 2 -1 1 1 2 0 5 1 2 0 4 -1 1 0 2 1 1 0 4 -1 2 1 1 -1 2 0 2 -1 1 0 3 -1 1 1 1 0 2 1 1 0 3 -1 1 0 1 1 1 0 4 -1 1 0 4 1 1 0 2 -1 1 0 3 1 1 -1 1 0 1 1 1 0 2 -1 2 1 1 0 2 1 1 0 5 -1 1 0 2 1 1 0 1 -1 1 1 1 0 2 1 1 -1 1 0 2 1 2 0 2 1 1 0 1 1 2 0 5 1 1 -1 1 1 1 0 1 -1 2 1 1 0 1 1 3 -1 3 0 3 -1 2 1 2 0 2 1 1 -1 1 0 1 -1 1 0 2 1 1 -1 5 0 3 1 1 -1 2 1 1 0 2 -1 1 0 1 1 1 -1 1 0 2 1 3 0 1 1 1 0 4 1 1 0 2 -1 1 0 1 1 1 -1 1 0 1 -1 1 1 2 0 1 1 2 0 1 -1 1 0 1 -1 3 0 2 1 1 0 2 1 1 0 6 1 1 0 2 -1 3 0 2 -1 1 0 3 1 1 0 1 -1 1 1 1 -1 2 0 4 1 1 0 1 -1 1 0 9 1 2 -1 1 1 1 0 1 -1 1 0 5 -1 1 0 3 -1 2 1 2 0 5 -1 2 1 1 0 7 1 2 -1 1 0 2 1 1 0 1 -1 2 0 5 1 2 0 1 -1 1 0 7 -1 1 0 10 1 1 0 3 -1 1 0 7 -1 1 1 1 0 3 -1 1 0 4 1 2 -1 1 1 1 0 2 1 2 0 3 1 1 0 3 -1 1 0 1 1 1 0 1 1 3 0 2 -1 2 1 1 -1 2 0 4 1 2 -1 1 0 5 -1 1 0 2 -1 1 0 1 1 3 0 1 -1 1 0 1 1 1 0 2 -1 1 0 1 -1 2 1 1 0 4 1 2 0 1 -1 1 0 1 -1 4 0 3 -1 3 0 4 -1 1 0 1 1 2 0 1 -1 1 0 2 1 2 0 4 1 5 0 5 1 2 -1 2 0 2 -1 1 0 2 -1 1 0 1 1 1 0 1 1 1 -1 1 0 4 1 3 0 3 -1 1 0 6 -1 1 0 2 -1 1 0 1 -1 1 0 3 -1 2 0 1 -1 2 0 1 1 1 0 4 1 1 0 1 1 1 0 7 1 1 -1 2 0 2 -1 1 0 2 1 1 -1 1 0 3 1 1 -1 1 0 1 -1 1 1 1 0 4 1 2 -1 1 0 1 1 1 0 1 1 1 0 3 -1 1 0 1 -1 1 0 2 -1 1 0 1 1 1 0 1 -1 1 1 2 0 2 -1 2 0 1 1 1 0 13 -1 1 0 2 -1 2 0 5 -1 1 0 2 -1 1 0 2 1 1 0 1 1 2 0 1 1 1 0 1 1 2 0 1 1 1 0 1 1 1 0 1 1 1 0 2 1 1 0 1 -1 1 0 4 -1 1 1 1 -1 1 0 2 -1 1 0 1 -1 2 0 1 -1 1 0 1 -1 1 0 1 -1 1 0 2 -1 1 0 2 1 2 0 3 -1 1 1 1 0 2 1 2 0 11 1 1 0 1 -1 1 0 2 1 3 0 1 -1 1 0 1 -1 2 0 1 1 1 0 4 1 1 0 1 1 1 0 2 -1 1 1 1 0 1 -1 1 1 1 -1 1 0 1 -1 1 0 3 1 1 0 2 -1 1 0 4 -1 1 0 1 -1 1 1 1 0 1 1 1 -1 1 0 2 -1 1 0 1 -1 1 0 3 1 1 -1 1 1 2 0 5 1 1 0 1 1 1 0 2 -1 1 0 6 1 1 -1 1 0 2 1 1 0 7 -1 1 0 1 -1 2 0 5 1 1 0 1 1 1 -1 1 0 1 1 1 -1 1 0 1 -1 1 0 2 1 1 0 2 1 2 0 4 1 1 0 1 1 1 0 3 -1 1 0 2 -1 1 0 3 -1 1 0 2 1 1 0 1 -1 2 0 6 -1 1 0 1 -1 1 0 7 1 2 0 1 -1 1 0 8 -1 1 1 1 0 8 1 1 -1 3 1 1 0 2 1 1 0 5 1 2 0 7 1 1 0 1 -1 1 0 2 1 1 -1 1 1 1 -1 1 0 3 1 1 0 3 -1 1 0 4 1 1 0 2 -1 1 0 6 -1 1 0 1 -1 1 " });
    unpacked(trade_of, new String[] { "0 1 1 1 2 1 3 1 0 1 1 1 6 1 7 1 0 1 10 1 2 1 8 1 0 1 10 1 2 1 9 1 0 1 10 1 4 1 6 1 0 1 10 1 4 1 7 1 0 1 10 1 0 1 5 1 0 1 10 1 -4 1 2 1 0 1 1 1 2 1 -2 1 0 1 1 1 2 1 -2 1 0 1 2 1 -1 1 2 1 0 1 2 1 -1 1 2 1 0 1 1 1 3 1 -2 1 0 1 1 1 3 1 -2 1 0 1 2 1 -1 1 2 1 0 1 2 1 -1 1 2 1 0 1 1 1 2 1 -2 1 0 1 1 1 2 1 -2 1 0 1 2 1 -4 1 2 1 0 1 2 1 -4 1 2 1 0 1 1 1 -1 1 4 1 0 1 1 1 -1 1 4 1 0 1 1 1 -2 1 4 1 0 1 1 1 -2 1 4 1 0 1 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 1 1 3 1 4 1 0 1 1 1 3 1 4 1 0 1 1 1 3 1 -2 1 0 1 1 1 3 1 -2 1 0 1 1 1 3 1 12 1 0 1 1 1 4 1 11 1 0 1 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 1 1 -3 1 -8 1 0 1 1 1 2 1 -3 1 0 1 1 3 0 1 1 1 2 1 -1 1 0 1 1 2 -11 1 0 1 2 1 -6 1 -17 1 0 1 1 1 5 1 8 1 0 1 1 1 0 1 3 1 0 1 1 3 0 1 1 1 0 1 3 1 0 1 2 1 -5 1 11 1 0 1 1 1 7 1 5 1 0 1 1 1 2 1 -1 1 0 1 1 1 3 1 -3 1 0 1 1 1 2 1 -1 1 0 1 2 1 -4 1 9 1 0 1 1 1 6 1 -10 1 0 1 1 1 0 1 3 1 0 1 1 3 0 1 1 1 0 1 3 1 0 1 2 1 -5 1 -6 1 0 1 1 1 5 1 -13 1 0 1 2 1 -7 1 10 1 0 1 2 1 -6 1 8 1 0 1 2 1 -6 1 8 1 0 1 2 1 -5 1 6 1 0 1 1 2 13 1 0 1 1 1 -2 1 7 1 0 2 5 1 -5 1 0 2 5 1 -5 1 0 2 4 1 -3 1 0 2 4 1 -5 1 0 2 3 1 -3 1 0 2 3 1 -2 1 0 2 3 1 -2 1 0 2 3 1 -4 1 0 2 3 1 -4 1 0 2 3 1 -2 1 0 2 3 1 -2 1 1 1 -19 1 -3 1 -4 1 1 1 -19 1 -3 1 -4 1 1 1 -19 1 -3 1 -2 1 1 1 -19 1 -3 1 -2 1 1 1 -18 1 -5 1 0 1 1 1 -18 1 -5 1 0 2 1 2 2 1 0 1 1 2 2 1 0 1 4 1 -5 1 2 1 0 1 4 1 -5 1 2 1 0 1 3 1 -3 1 -2 1 0 1 3 1 -3 1 -2 1 0 1 4 1 -5 1 0 2 4 1 -5 1 0 2 1 2 -2 1 0 1 1 2 -2 1 0 1 2 1 -1 1 4 1 0 1 2 1 -1 1 4 1 0 1 1 1 4 1 6 1 0 1 1 1 5 2 0 1 2 1 -1 1 4 1 0 1 2 1 -1 1 4 1 0 1 1 1 4 2 0 1 1 1 5 1 3 1 0 1 2 1 -3 1 -4 1 0 1 2 1 -4 1 -3 1 0 1 1 1 4 1 5 1 0 1 1 1 5 1 4 1 0 1 2 1 -3 1 -4 1 0 1 2 1 -4 1 -3 1 0 1 1 1 3 1 5 1 0 1 1 1 4 2 0 1 4 1 0 1 4 1 0 1 4 1 0 1 4 1 0 1 3 1 7 1 5 1 0 1 3 1 8 1 4 1 0 1 3 1 6 1 -1 1 0 1 3 1 6 1 -1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 3 1 -4 1 0 2 3 2 -9 1 0 1 3 1 0 1 -4 1 0 1 3 1 0 1 -5 1 0 1 3 1 -1 1 -3 1 0 1 4 1 -10 1 5 1 0 1 1 1 10 1 -9 1 0 1 1 1 2 1 1 1 0 1 1 1 3 1 -1 1 0 1 1 1 2 1 1 1 0 1 2 1 -9 1 6 1 0 1 1 1 0 1 -3 1 0 1 1 1 -8 1 5 1 0 1 1 1 -7 1 3 1 0 1 1 1 -7 1 2 1 0 1 1 1 -7 1 2 1 0 2 5 1 -5 1 0 2 4 1 -3 1 0 2 4 1 -5 1 0 2 3 1 -3 1 0 2 3 1 -2 1 0 2 3 1 -2 1 0 2 3 1 -4 1 0 2 3 1 -4 1 0 2 3 1 -2 1 0 2 3 1 -2 1 0 1 1 1 5 1 1 1 0 1 1 1 9 1 4 1 1 1 -19 1 -4 1 -5 1 1 1 -17 1 -7 1 -9 1 1 1 -17 1 -5 1 -4 1 1 1 -17 1 -5 1 -4 1 1 1 -18 1 -7 2 1 1 -18 1 -11 1 -10 1 0 1 5 1 -2 1 -1 1 0 1 3 1 1 1 3 1 0 1 4 1 -2 2 0 1 4 1 -2 2 0 1 7 1 -4 1 2 1 0 1 7 1 -4 1 2 1 0 1 5 1 -1 1 4 1 0 1 5 1 -1 1 4 1 0 1 5 1 2 1 12 1 0 1 5 1 3 1 11 1 0 1 3 2 8 1 0 1 3 1 4 1 7 1 0 1 3 1 1 1 4 1 0 1 3 1 1 1 4 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 1 1 2 1 0 2 1 1 2 1 0 2 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 2 1 -1 1 4 1 0 1 2 2 -1 1 0 1 2 1 0 1 -5 1 0 1 2 1 0 1 -6 1 0 1 2 1 -1 1 -3 1 0 1 3 1 -5 1 0 2 1 1 7 1 -7 1 0 1 2 1 -3 1 6 1 0 1 2 1 -2 1 4 1 0 1 2 1 -2 1 4 1 0 1 2 1 -1 1 1 1 0 1 1 1 2 1 -1 1 0 1 1 1 -3 1 5 1 0 2 4 1 -3 1 0 2 4 1 -5 1 0 2 3 1 -3 1 0 2 3 1 -2 1 0 2 3 1 -2 1 0 2 ",
      "3 1 -4 1 0 2 3 1 -4 1 0 2 3 1 -2 1 0 2 3 1 -2 1 0 1 1 1 -1 1 -4 1 0 1 1 1 -1 1 -4 1 0 1 1 1 -1 1 -2 1 0 1 1 1 -1 1 -2 1 0 1 2 1 -1 1 2 1 0 1 2 1 -1 1 2 1 0 1 1 1 3 1 4 1 0 1 1 1 3 1 4 1 1 1 -18 1 -3 1 -2 1 1 1 -18 1 -3 1 -2 1 1 1 -19 1 -3 1 -6 1 1 1 -19 1 -3 1 -6 1 1 1 -15 1 -6 1 -8 1 1 1 -15 1 -6 1 -8 1 0 1 5 1 -1 1 -2 1 0 1 5 1 -1 1 -2 1 0 1 10 1 -1 1 11 1 0 1 10 1 0 1 10 1 0 1 7 1 1 1 13 1 0 1 7 1 2 1 12 1 0 1 7 1 0 1 8 1 0 1 7 1 0 1 8 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 1 1 2 1 0 2 1 1 2 1 0 2 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 1 1 0 3 1 2 0 2 1 2 0 2 1 2 -7 1 0 1 1 1 0 1 -6 1 0 1 3 1 -4 1 0 2 3 1 -4 1 -1 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1 0 2 4 1 -5 1 0 2 3 1 -3 1 0 2 3 1 -2 1 0 2 3 1 -2 1 0 2 3 1 -4 1 0 2 3 1 -4 1 0 2 3 1 -2 1 0 2 3 1 -2 1 0 1 1 1 -4 1 5 1 0 1 1 1 3 1 -2 1 0 1 2 1 -2 1 0 2 2 1 -2 1 0 2 2 1 -2 1 0 2 2 1 -2 1 0 2 2 1 7 1 -5 1 0 1 2 1 0 1 2 1 0 1 1 1 5 1 2 1 0 1 1 1 5 1 2 1 1 1 -17 1 -1 1 -3 1 1 1 -10 1 -4 1 -3 1 1 1 -11 1 -7 1 -3 1 1 1 -11 1 -6 1 7 1 1 1 -11 1 -6 1 8 1 1 1 -10 1 -8 1 -5 1 0 1 8 1 -3 1 2 1 0 1 1 2 12 1 0 1 1 1 2 1 11 1 0 1 2 1 0 1 -2 1 0 1 2 1 0 1 -2 1 0 1 1 1 3 1 8 1 0 1 1 1 4 1 7 1 0 1 2 1 0 1 -2 1 0 1 2 1 0 1 -2 1 0 1 1 1 2 1 -2 1 0 1 1 1 2 1 -2 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 1 1 4 1 2 1 0 1 1 1 4 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 1 1 2 2 0 1 1 1 2 2 0 1 2 1 0 1 -11 1 0 1 3 1 -6 1 -4 1 0 1 2 1 -2 1 -4 1 0 1 2 1 -3 2 0 1 2 1 -3 1 -6 1 0 1 2 1 -4 1 -5 1 0 1 1 1 -2 1 3 1 0 2 3 1 -3 1 0 2 3 1 -2 1 0 2 3 1 -2 1 0 2 3 1 -4 1 0 2 3 1 -4 1 0 2 3 1 -2 1 0 2 3 1 -2 1 0 1 2 1 -4 1 6 1 0 1 2 1 -1 1 1 1 0 1 2 1 -2 1 5 1 0 1 2 1 -1 1 3 1 0 1 2 1 -2 1 5 1 0 1 4 1 -1 1 3 1 0 1 2 1 5 1 -3 1 0 1 2 1 3 1 0 2 2 1 3 1 0 2 2 1 9 1 6 1 1 1 -11 1 -3 1 5 1 1 1 -13 1 -3 1 6 1 1 1 -12 1 -4 1 5 1 1 1 -12 1 -4 1 6 1 1 1 -9 1 -5 1 4 1 1 1 -9 1 -11 1 -1 1 0 1 4 1 2 1 -3 1 0 1 4 1 2 1 -3 1 0 1 4 1 0 1 -1 1 0 1 4 1 0 1 -1 1 0 1 1 1 2 1 -2 1 0 1 1 1 2 1 -2 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 1 1 6 1 1 1 0 1 1 1 6 1 1 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1 0 1 1 1 4 1 1 1 0 1 1 1 4 1 1 1 0 1 2 1 -6 2 0 1 2 1 -7 1 -5 1 0 1 1 1 -1 1 -5 1 0 1 1 1 -2 1 -4 1 0 1 1 1 -4 1 -8 1 0 1 1 1 -5 1 -7 1 0 2 3 1 -2 1 0 2 3 1 -2 1 0 2 3 1 -4 1 0 2 3 1 -4 1 0 2 3 1 -2 1 0 2 3 1 -2 1 0 1 1 1 3 1 -1 1 0 1 2 1 -1 1 1 1 0 1 2 1 -2 1 5 1 0 1 2 1 -1 1 3 1 0 1 2 1 -2 1 5 1 0 1 5 1 1 1 3 1 0 1 4 1 0 1 4 1 0 1 3 1 5 1 0 2 3 1 5 1 0 2 3 1 10 1 6 1 1 1 -12 1 -2 1 -8 1 1 1 -14 1 -5 1 -8 1 1 1 -13 1 -5 1 -6 1 1 1 -12 1 -6 2 1 1 -11 1 -6 1 -4 1 1 1 -10 1 -12 1 -10 1 0 1 6 1 0 1 6 1 0 1 6 1 0 1 6 1 0 1 6 1 0 1 6 1 0 1 5 1 1 1 4 1 0 1 4 1 1 1 2 1 0 1 3 1 2 2 0 1 2 2 0 2 1 1 3 1 -2 1 0 2 3 1 -4 1 0 2 3 1 -2 1 0 2 3 1 -2 1 0 1 1 1 -2 1 2 1 0 1 1 1 -1 2 0 1 1 1 -2 1 3 1 0 1 1 1 -1 1 1 1 0 1 1 1 -2 1 3 1 0 1 1 1 -1 2 0 2 3 1 -3 1 0 2 3 1 -2 1 0 2 3 1 -2 1 0 1 3 1 -1 1 4 1 0 1 3 1 0 1 3 1 0 1 4 1 -2 1 7 1 0 1 4 1 -1 1 6 1 0 1 6 1 -1 1 7 1 0 1 6 1 0 1 6 1 0 1 3 1 4 1 0 2 3 1 4 1 0 1 1 1 -5 1 0 1 -5 1 1 1 -5 1 -1 1 -4 1 1 1 -7 1 -1 1 ",
      "-5 1 1 1 -7 1 -2 1 -4 1 1 1 -7 1 -2 1 -6 1 1 1 -7 1 -3 1 -5 1 0 2 3 1 -2 1 0 2 3 1 -2 1 0 1 1 1 -1 1 0 2 1 1 -1 1 0 2 1 1 -1 1 2 1 0 1 1 1 -1 1 2 1 0 1 1 1 -1 1 0 2 1 1 -1 1 0 3 3 1 -2 1 0 2 3 1 -2 1 0 1 3 1 -1 1 4 1 0 1 3 1 0 1 3 1 0 1 4 1 -2 1 7 1 0 1 4 1 -1 1 6 1 0 1 6 1 -1 1 7 1 0 1 6 1 0 1 6 1 0 1 3 1 4 1 0 2 3 1 4 1 0 1 1 1 -11 1 1 1 -8 1 1 1 -10 1 0 1 -9 1 1 1 -11 1 -1 1 -6 1 1 1 -10 1 -2 1 -7 1 1 1 -9 1 -3 2 1 1 -9 1 -3 1 -6 1 0 1 4 1 1 1 2 1 0 1 3 1 2 2 0 1 2 2 0 2 2 1 0 1 2 1 0 1 1 2 -3 1 0 1 1 1 0 1 1 1 0 1 1 2 -1 1 0 1 1 1 0 1 1 1 0 1 2 1 -2 1 4 1 0 1 2 1 0 1 2 1 0 1 5 1 0 1 10 1 0 1 5 1 1 1 9 1 0 1 6 1 1 1 10 1 0 1 6 1 2 1 9 1 0 1 7 1 1 1 4 1 0 1 6 1 2 1 5 1 0 1 3 1 2 1 -2 1 0 1 3 1 2 1 -2 1 0 1 2 2 0 2 2 2 0 1 1 1 -9 1 0 1 -9 1 1 1 -9 1 -1 1 -8 1 1 1 -9 1 -1 1 -8 1 1 1 -9 1 -2 1 -7 1 1 1 -8 1 -4 1 -10 1 1 1 -8 1 -5 1 -9 1 0 1 1 2 0 2 1 2 0 2 6 1 -1 1 10 1 0 1 6 1 0 1 9 1 0 1 6 1 2 1 10 1 0 1 6 1 3 1 9 1 0 1 8 1 -1 1 9 1 0 1 8 1 0 1 8 1 0 1 3 1 2 1 -2 1 0 1 3 1 2 1 -2 1 0 1 2 2 0 2 2 2 0 1 1 1 -11 1 1 1 -8 1 1 1 -10 1 0 1 -9 1 1 1 -9 1 -1 1 -5 1 1 1 -8 1 -2 1 -6 1 1 1 -7 1 -3 1 -5 1 1 1 -7 1 3 1 0 2 5 1 0 1 3 1 0 1 4 1 7 1 10 1 0 1 5 1 1 1 3 1 0 1 4 1 2 1 4 1 0 1 5 1 1 1 3 1 0 1 5 1 -5 1 -2 1 0 1 4 1 3 1 6 1 0 1 4 1 -3 1 0 2 4 1 2 2 0 1 4 1 2 2 0 1 2 1 4 1 -2 1 0 1 2 1 4 1 -2 1 1 1 -5 1 4 1 0 1 1 1 -4 1 3 1 0 1 1 1 -4 1 -2 2 1 1 -4 1 -2 2 1 1 -2 1 -4 1 2 1 1 1 -2 1 -4 1 2 1 0 1 5 1 -4 1 0 2 4 1 -3 1 0 2 4 1 2 2 0 1 4 1 2 2 0 1 2 1 4 1 -2 1 0 1 2 1 4 1 -2 1 1 1 -7 1 -1 1 -7 1 1 1 -6 1 -2 1 -8 1 1 1 -7 1 -1 1 -3 1 1 1 -7 1 4 1 2 1 1 1 -6 1 -3 1 -2 1 1 1 -6 1 2 1 4 1 0 1 6 1 1 1 7 1 0 1 5 1 2 1 8 1 0 1 7 1 1 1 4 1 0 1 7 1 -4 1 -1 1 0 1 6 1 3 2 0 1 6 1 -2 1 -3 1 1 1 -4 1 5 1 0 1 1 1 -3 1 4 1 0 1 1 1 -3 1 0 1 1 2 -3 1 0 1 1 2 0 1 -2 1 2 1 1 1 0 1 -2 1 2 1 0 1 7 1 -3 2 0 1 6 1 -2 1 -3 1 1 1 -5 1 4 1 -3 1 1 1 -4 1 0 1 -5 1 1 1 -7 1 4 1 0 1 1 1 -7 1 4 1 -1 1 1 1 -6 1 -1 1 -3 1 1 1 -6 1 1 1 2 1 0 1 2 1 1 2 0 1 4 1 1 2 0 1 4 1 -1 1 -3 1 0 1 5 1 -3 1 -1 1 0 1 4 1 2 1 3 1 1 1 -1 1 0 2 1 1 -1 1 0 2 1 1 -3 1 2 1 3 1 1 1 -3 1 2 2 1 1 -1 1 0 1 -1 1 1 1 -1 1 0 1 -1 1 0 1 5 1 -2 2 0 1 5 1 -2 1 -1 1 1 1 0 1 2 1 0 1 1 1 0 1 3 3 1 1 3 1 2 1 5 1 1 1 5 2 -15 1 -21 1 -16 1 -19 1 -15 1 -21 1 -17 1 -19 1 -16 1 -17 1 -20 1 -21 1 -16 1 -17 1 -22 1 -23 1 -18 1 -21 1 -19 1 -20 2 -21 1 -22 1 -23 1 0 3036 " });
    unpacked(there, new String[] { "1 24 0 192 " });
    unpacked(source, new String[] { "-1 24 0 62 1 3 0 3 1 3 0 3 1 3 0 9 -1 3 0 3 -1 3 0 9 1 3 0 3 1 3 0 9 -1 3 0 3 -1 3 0 9 1 3 0 3 1 3 0 9 -1 3 0 3 -1 3 0 3 -1 3 0 19 " });
    unpacked(into, new String[] { "-1 24 0 192 " });
    unpacked(density, new String[] { "1 24 0 192 " });
    unpacked(body_next, new String[] { "-1 24 0 62 88 1 89 1 93 1 0 3 94 1 95 1 99 1 0 3 100 1 101 1 123 1 0 9 -88 1 -89 1 -93 1 0 3 -94 1 -95 1 -99 1 0 3 24 2 6 1 0 3 130 1 131 1 135 1 0 3 136 1 137 1 159 1 0 9 -124 1 -125 1 -129 1 0 3 -130 1 -131 1 -135 1 0 3 24 2 6 1 0 3 166 1 167 1 171 1 0 3 172 1 173 1 0 10 -160 1 -161 1 -165 1 0 3 -166 1 -167 1 -171 1 0 3 -172 1 -173 1 0 20 " });
    unpacked(stand, new String[] { "1024 1 " });
    unpacked(body_head, new String[] { "86 1 " });
    unpacked(body_size, new String[] { "27 1 " });
    unpacked(gate, new String[] { "1 24 " });
    unpacked(across, new String[] { "191 1 766 1 909 1 4364 1 1027 1 4482 1 41 1 40 1 159 1 158 1 877 1 876 1 4331 1 4330 1 729 1 728 1 127 1 126 1 1589 1 5044 1 987 1 4442 1 265 1 840 1 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 1 -696 1 168 2 24 2 168 2 24 6 -840 2 168 2 -840 2 168 3 -696 1 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 -696 1 168 3 -840 2 168 2 -840 2 24 6 168 2 24 2 168 2 -696 1 168 1 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 1032 2 168 1 -5016 1 888 1 -4296 1 168 2 888 2 24 2 -5160 2 888 2 168 2 888 1 -4296 1 168 1 -5016 1 1032 2 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 1 -696 1 168 2 24 2 168 2 24 6 -840 2 168 2 -840 2 168 3 -696 1 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 -696 1 168 3 -840 2 168 2 -840 2 24 6 168 2 24 2 168 2 -696 1 168 1 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 1032 2 168 2 888 2 168 2 888 2 24 4 888 2 168 2 888 2 168 2 1032 2 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 1 -696 1 168 2 24 2 168 2 24 6 -840 2 168 2 -840 2 168 3 -696 1 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 -696 1 168 3 -840 2 168 2 -840 2 24 6 168 2 24 2 168 2 -696 1 168 1 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 1032 2 168 2 888 2 168 2 888 2 24 4 888 2 168 2 888 2 168 2 1032 2 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 1 -696 1 168 2 24 2 168 2 24 6 -840 2 168 2 -840 2 168 3 -696 1 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 -696 1 168 3 -840 2 168 2 -840 2 24 6 168 2 24 2 168 2 -696 1 168 1 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 1032 2 168 2 888 2 168 2 888 2 24 4 888 2 168 2 888 2 168 2 1032 2 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 1 -696 1 168 2 24 2 168 2 24 6 -840 2 168 2 -840 2 168 3 -696 1 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 ",
      "168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 -696 1 168 3 -840 2 168 2 -840 2 24 6 168 2 24 2 168 2 -696 1 168 1 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 1032 2 -5016 1 168 1 -4296 1 888 1 168 2 888 2 -5160 2 24 2 888 2 168 2 -4296 1 888 1 -5016 1 168 1 1032 2 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 1 -696 1 168 2 24 2 168 2 24 6 -840 2 168 2 -840 2 168 3 -696 1 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 168 4 24 2 168 2 24 8 168 2 24 2 168 4 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 -696 1 168 3 -840 2 168 2 -840 2 24 6 168 2 24 2 168 2 -696 1 168 1 24 16 -120 2 24 2 -120 4 24 72 -120 4 24 2 -120 2 24 16 " });
    unpacked(opposite, new String[] { "23 1 22 1 21 1 20 1 19 1 18 1 17 1 16 1 15 1 14 1 13 1 12 1 11 1 10 1 9 1 8 1 7 1 6 1 5 1 4 1 3 1 2 1 1 1 0 1 24 5160 " });
    unpacked(unit, new String[] { "181 2 0 1 181 1 -181 1 0 1 181 1 0 1 181 2 0 1 -181 1 0 1 181 2 0 1 181 1 -181 1 256 1 0 2 256 1 0 2 -181 1 75 1 0 1 -181 1 437 1 0 1 -181 1 0 1 75 1 -181 1 0 1 437 1 0 1 -181 1 -437 1 0 1 -181 1 -75 1 -256 2 0 1 -256 2 0 1 -256 2 0 1 -256 2 0 2 -181 1 -75 1 0 1 -181 1 -437 1 -181 1 0 1 437 1 -181 1 0 1 75 1 -181 1 437 1 0 1 -181 1 75 1 0 1 " });
    unpacked(offset, new String[] { "1 2 0 1 1 1 -1 1 0 1 1 1 0 1 1 2 0 1 -1 1 0 1 1 2 0 1 1 1 -1 1 1 1 0 2 1 1 0 2 -1 1 0 2 -1 1 2 1 0 1 -1 1 0 2 -1 1 0 1 2 1 0 1 -1 1 -2 1 0 1 -1 1 0 1 -1 2 0 1 -1 2 0 1 -1 2 0 1 -1 2 0 2 -1 1 0 2 -1 1 -2 1 -1 1 0 1 2 1 -1 1 0 2 -1 1 2 1 0 1 -1 1 0 2 " });
    unpacked(bright, new String[] { "1073741824 24 " });
    unpacked(mass, new String[] { "21233664 1 " });
    unpacked(weighs, new String[] { "21233664 1 " });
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

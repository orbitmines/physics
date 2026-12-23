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
//       a.deactivate
//       b.deactivate
//       a.vertex.fold(b.vertex)
//     }
//   }
//
//   rule /c "Movement, steered" | σ (x: Ray{active}) => x.hand(x.bounced == 1 ? x.behind.steps : x.steered.steps)
//
//   rule /4 "Arrival" (x: Ray) => x.settle
//
//   rule /M.2 "Creation" | ν (x: Vertex{neutral}) => {
//     sign := draw([1, 1], [1, -1])
//     x.unfold
//     x.rays.each.activate
//     x.rays.each.polarity = sign
//   }
//
//   rule /S.1 "Emission" (x: 1 Boundary{emits}) => {
//     x.ray.steps.activate
//     x.ray.steps.polarity = x.vertex.source.choose("polarity")(x.ray.exit)
//     x.ray.steps.charge = x.vertex.source.choose("charge")(x.ray.exit)
//   }
//
//   rule /S.v "Transport" (x: Source{moves}) => x.move
// }
//
public class XOR_XOR {
  static final int P = 108, W = 12, S = 1, WAYS = 12, seed = 1, ticks = 20;
  static int tick = 0;
  static int[] active = new int[1296];
  static int[] polarity = new int[1296];
  static int[] charge = new int[1296];
  static int[] bounced = new int[1296];
  static int[] folds = new int[1296];
  static int[] came = new int[1296];
  static int[] struck = new int[1296];
  static int[] arriving = new int[1296];
  static int[] took = new int[1296];
  static int[] gave = new int[1296];
  static int[] offer = new int[1296];
  static int[] arriving_polarity = new int[1296];
  static int[] put_polarity = new int[1296];
  static int[] wrote_polarity = new int[1296];
  static int[] arriving_charge = new int[1296];
  static int[] put_charge = new int[1296];
  static int[] wrote_charge = new int[1296];
  static int[] arriving_bounced = new int[1296];
  static int[] put_bounced = new int[1296];
  static int[] wrote_bounced = new int[1296];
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
  static int[] body_next = new int[108];
  static int[] body_next_new = new int[108];
  static int[] momentum = new int[3];
  static int[] hold_p = new int[3];
  static int[] was_p = new int[3];
  static int[] owed_p = new int[3];
  static int[] room_s = new int[2];
  static int[] advance = new int[3];
  static int[] moved = new int[1];
  static int[] going = new int[1];
  static int[] blocked = new int[1];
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
      moved[s] = 0;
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
              took[a] += 1;
              took[b] += 1;
              int v3 = (a / W);
              int v4 = (b / W);
              folds[a] += 1;
              struck[a] = (tick + 1);
              met[v3] += 1;
              met[v4] += 1;
              if (((into[v3] < 0) && (into[v4] < 0))) {
                offer[a] = (1 + rnd(30, r));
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
              for (int e2 = 0; e2 < W; e2++) {
                int ex = unit[(e2 * 3)];
                int ey = unit[((e2 * 3) + 1)];
                int ez = unit[((e2 * 3) + 2)];
                int over = (((ex * cx) + (ey * cy)) + (ez * cz));
                int along = (((ex * ux) + (ey * uy)) + (ez * uz));
                if (((((e2 != v6) && (over > 0)) && (across[((v5 * W) + e2)] >= 0)) && ((along > v11) || ((along == v11) && (over > v12))))) {
                  v11 = along;
                  v12 = over;
                  v4 = ((v5 * W) + e2);
                }
              }
            }
          }
          int v15 = across[v4];
          int v16 = ((v15 >= 0) ? opposite[Math.max(v15, 0)] : (-1));
          int v17 = ((v0 == 1) ? v3 : v16);
          if ((v17 >= 0)) {
            arriving[v17] += active[r];
            came[v17] = (r + 1);
            arriving_polarity[v17] += polarity[r];
            arriving_charge[v17] += charge[r];
            int v18 = (v17 / W);
            if ((there[v18] != 1)) {
              there[v18] = 2;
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

  static void rule2() {
    for (int r = 0; r < P * W; r++) {
      if ((there[(r / W)] == 1)) {
        if ((1 == 1)) {
          active[r] = Math.min(arriving[r], 1);
          polarity[r] = ((active[r] > 0) ? Math.max((-1), Math.min(1, arriving_polarity[r])) : 0);
          arriving_polarity[r] = 0;
          if ((polarity[r] == 0)) {
            active[r] = 0;
          }
          charge[r] = ((active[r] > 0) ? Math.max((-1), Math.min(1, arriving_charge[r])) : 0);
          arriving_charge[r] = 0;
          bounced[r] = 0;
          arriving[r] = 0;
        }
      }
    }
  }

  static void rule3() {
    for (int n = 0; n < P; n++) {
      if ((there[n] == 1)) {
        int v0 = 0;
        for (int v1 = 0; v1 < W; v1++) {
          int v2 = ((n * W) + v1);
          v0 = (v0 + active[v2]);
        }
        if (((source[n] < 0) && (v0 == 0))) {
          int v3 = (-1);
          int v4 = (1 + 1);
          int v5 = (rnd(64, n) % Math.max(1, v4));
          int v6 = v3;
          if ((v5 < 1)) {
            v6 = 1;
          }
          int v7 = v6;
          for (int v8 = 0; v8 < W; v8++) {
            int v9 = ((n * W) + v8);
            folds[v9] = 0;
          }
          int v10 = ((into[n] < 0) ? (last[n] - 1) : n);
          if ((v10 >= 0)) {
            returning[v10] = 1;
          } else {
            int v11 = (-1);
            for (int v12 = 0; v12 < W; v12++) {
              int v13 = ((n * W) + v12);
              int v14 = across[v13];
              if (((v11 < 0) && (v14 >= 0))) {
                int v15 = (v14 / W);
                if ((there[v15] != 1)) {
                  v11 = v15;
                }
              }
            }
            if ((v11 >= 0)) {
              there[v11] = 2;
            } else {
              density[n] += 1;
            }
          }
          made[n] += 1;
          made_at[n] = (tick + 1);
          for (int v16 = 0; v16 < W; v16++) {
            int v17 = ((n * W) + v16);
            gave[v17] += 1;
          }
          for (int v18 = 0; v18 < W; v18++) {
            int v19 = ((n * W) + v18);
            put_polarity[v19] += v7;
            wrote_polarity[v19] += 1;
          }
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

  static void rule3_done() {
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

  static void rule4() {
    for (int r = 0; r < P * W; r++) {
      if ((there[(r / W)] == 1)) {
        int v0 = (r / W);
        int v1 = source[v0];
        int v2 = 0;
        if ((v1 >= 0)) {
          if (((((on[v1] > 0) && (moved[v1] == 0)) && (gate[(((v1 * W) + r) - (v0 * W))] > 0)) && (rnd(80, r) < bright[(((v1 * W) + r) - (v0 * W))]))) {
            v2 = 1;
          }
        }
        if ((v2 == 1)) {
          int v3 = across[r];
          int v4 = ((v3 >= 0) ? opposite[Math.max(v3, 0)] : (-1));
          if ((v4 >= 0)) {
            gave[v4] += 1;
          }
          int v5 = across[r];
          int v6 = ((v5 >= 0) ? opposite[Math.max(v5, 0)] : (-1));
          int v7 = (r / W);
          int v8 = source[v7];
          int v9 = ((v8 >= 0) ? choose_polarity[((Math.max(v8, 0) * W) + (r - ((r / W) * W)))] : 0);
          if ((v6 >= 0)) {
            put_polarity[v6] += v9;
            wrote_polarity[v6] += 1;
          }
          int v10 = across[r];
          int v11 = ((v10 >= 0) ? opposite[Math.max(v10, 0)] : (-1));
          int v12 = (r / W);
          int v13 = source[v12];
          int v14 = ((v13 >= 0) ? choose_charge[((Math.max(v13, 0) * W) + (r - ((r / W) * W)))] : 0);
          if ((v11 >= 0)) {
            put_charge[v11] += v14;
            wrote_charge[v11] += 1;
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
      going[s] = 0;
      blocked[s] = 0;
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
      if ((g > 0)) {
        int r = Math.min(500000, (((a0 * 4096) / g) * Math.max(1, mass[s])));
        nu = (root((4096 * (1024 + r))) - 2048);
      }
      for (int i = 0; i < 3; i++) {
        int h = Math.max((-26000), Math.min(26000, (hold_p[((s * 3) + i)] / 256)));
        owed_p[((s * 3) + i)] += ((nu * h) / 4096);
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
        int px = momentum[(s * 3)];
        int py = momentum[((s * 3) + 1)];
        int pz = momentum[((s * 3) + 2)];
        int most = Math.max(Math.max(mass[s], Math.max(px, (0 - px))), Math.max(Math.max(py, (0 - py)), Math.max(pz, (0 - pz))));
        int fine = Math.max(1, (20000 / Math.max(1, most)));
        int m = (mass[s] * fine);
        px = (px * fine);
        py = (py * fine);
        pz = (pz * fine);
        int size = Math.max(1, root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))));
        advance[(s * 3)] += ((px * 1024) / size);
        advance[((s * 3) + 1)] += ((py * 1024) / size);
        advance[((s * 3) + 2)] += ((pz * 1024) / size);
        most = 0;
        for (int d = 0; d < WAYS; d++) {
          int along = (((advance[(s * 3)] * offset[(d * 3)]) + (advance[((s * 3) + 1)] * offset[((d * 3) + 1)])) + (advance[((s * 3) + 2)] * offset[((d * 3) + 2)]));
          if (((along > most) && (along >= (1024 * (((offset[(d * 3)] * offset[(d * 3)]) + (offset[((d * 3) + 1)] * offset[((d * 3) + 1)])) + (offset[((d * 3) + 2)] * offset[((d * 3) + 2)])))))) {
            most = along;
            going[s] = (d + 1);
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
                  best = Math.max(best, (s + 1));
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
        if ((blocked[s] == 0)) {
          source[n] = s;
          there[n] = 1;
          body_next[n] = body_next_new[n];
          if ((into[n] >= 0)) {
            returning[n] = 1;
          }
        }
        landing[n] = 0;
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
      if (((going[s] > 0) && (blocked[s] == 0))) {
        moved[s] = going[s];
        int h = across[(((body_head[s] * W) + going[s]) - 1)];
        if ((h >= 0)) {
          body_head[s] = (h / W);
        }
        for (int i = 0; i < 3; i++) {
          advance[((s * 3) + i)] -= (1024 * offset[(((going[s] - 1) * 3) + i)]);
        }
      }
    }
  }

  public static void main(String[] args) {
    unpacked(active, new String[] { "1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 1 2 0 1 -1 1 0 8 -1 3 0 4 1 1 0 3 1 1 0 1 1 1 0 5 -1 1 0 3 -1 1 0 4 1 1 0 2 1 3 -1 1 0 2 -1 1 0 1 1 1 -1 1 0 2 -1 1 0 2 1 1 0 6 1 1 0 3 -1 2 1 1 0 2 1 1 -1 1 0 1 -1 1 0 5 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 2 1 1 0 3 -1 1 0 2 1 1 0 2 -1 1 0 3 -1 2 0 3 -1 1 0 3 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 5 1 1 -1 1 0 1 1 1 -1 1 0 1 -1 1 0 1 1 1 0 3 -1 1 0 1 -1 2 0 3 1 1 -1 1 1 1 0 1 1 1 0 3 1 4 -1 1 0 1 -1 1 0 1 -1 1 0 2 1 1 -1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 5 1 1 0 7 1 2 0 2 -1 1 0 4 1 1 0 1 1 1 -1 2 1 1 0 6 -1 1 0 1 -1 1 0 2 -1 2 0 2 1 1 0 11 -1 1 0 7 1 1 0 4 1 1 0 1 1 1 0 4 -1 1 0 2 1 2 0 1 1 1 0 8 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 1 1 -1 1 0 3 -1 1 0 4 1 1 0 1 -1 1 1 2 0 5 1 1 0 1 -1 2 0 1 -1 2 0 1 1 1 0 9 1 1 0 1 -1 1 1 2 0 1 -1 1 0 5 -1 1 0 2 -1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 1 1 1 0 1 -1 2 0 3 1 2 0 2 1 1 0 1 -1 1 0 2 1 1 0 2 -1 1 0 2 1 1 -1 2 0 3 -1 1 0 2 1 1 0 1 1 1 0 4 1 1 0 5 -1 3 0 3 -1 1 0 4 -1 1 1 2 0 4 1 2 0 1 1 2 0 1 -1 2 1 4 -1 2 0 1 -1 2 1 1 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 1 1 0 2 -1 1 0 4 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 0 3 1 3 0 2 -1 2 1 1 0 4 -1 3 0 1 1 1 0 1 1 1 -1 1 0 2 1 1 0 3 1 1 0 1 -1 1 0 4 1 1 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 1 1 0 5 1 2 0 1 -1 1 0 2 -1 1 0 5 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1 " });
    unpacked(polarity, new String[] { "1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 -1 2 -2 1 -1 1 0 6 -2 1 0 1 1 3 0 4 -1 1 0 3 -1 1 0 1 -1 1 0 5 1 1 0 3 1 1 0 4 -1 1 0 2 -1 3 1 1 0 2 1 1 0 1 -1 1 1 1 0 2 1 1 0 2 -1 1 0 6 -1 1 0 3 1 3 0 2 1 2 0 1 1 1 0 2 2 1 0 2 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 1 -2 1 -1 1 0 1 -2 2 -1 1 0 2 -1 1 0 2 -1 1 0 3 1 2 0 3 1 1 0 3 1 2 0 3 -1 2 0 1 -1 1 0 1 -1 1 0 5 -1 1 1 1 0 1 -1 1 1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 1 1 2 0 3 -1 1 1 1 -1 1 0 1 -1 1 0 3 -1 4 1 1 0 1 1 1 0 1 1 1 0 2 1 2 2 1 1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 4 -2 1 -1 1 0 7 -1 2 0 2 1 1 0 4 -1 1 0 1 -1 1 1 2 -1 1 0 6 1 1 0 1 1 1 0 2 1 2 0 2 -1 1 0 11 1 1 0 7 -1 1 0 4 -1 1 0 1 -1 1 0 4 1 1 0 2 1 2 2 1 1 1 2 1 0 7 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 -1 2 0 3 -1 1 0 4 -1 1 -2 1 1 1 -1 2 0 5 -1 1 0 1 1 2 0 1 1 2 0 1 -1 1 0 9 -1 1 0 1 1 1 -1 2 0 1 1 1 0 5 1 1 0 2 1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 2 -2 1 -1 2 0 3 -1 2 0 2 -1 1 0 1 1 1 0 2 -1 1 0 2 1 1 0 2 -1 1 1 2 0 3 1 1 0 2 -1 1 0 1 -1 1 0 4 -1 1 0 5 1 3 0 3 1 1 0 4 1 1 -1 2 0 4 -1 2 0 1 -1 2 0 1 1 8 0 1 1 3 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 -1 1 -2 1 0 1 -1 1 -2 1 0 3 -1 1 0 3 1 1 0 1 -1 1 0 1 1 1 0 3 -1 3 0 2 1 2 -1 1 0 4 1 3 0 1 -1 1 0 1 -1 1 1 1 0 2 -1 1 0 3 -1 1 0 1 1 1 0 4 -1 1 1 1 0 3 1 1 0 1 -1 1 0 1 1 1 -1 1 0 5 1 2 0 1 1 1 0 2 1 1 0 1 2 1 0 3 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1 " });
    unpacked(charge, new String[] { "1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 1 2 0 1 -1 1 0 8 -1 3 0 4 1 1 0 3 1 1 0 1 1 1 0 5 -1 1 0 3 -1 1 0 4 1 1 0 2 1 3 -1 1 0 2 -1 1 0 1 1 1 -1 1 0 2 -1 1 0 2 1 1 0 6 1 1 0 3 -1 2 1 1 0 2 1 1 -1 1 0 1 -1 1 0 5 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 2 1 1 0 3 -1 1 0 2 1 1 0 2 -1 1 0 3 -1 2 0 3 -1 1 0 3 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 5 1 1 -1 1 0 1 1 1 -1 1 0 1 -1 1 0 1 1 1 0 3 -1 1 0 1 -1 2 0 3 1 1 -1 1 1 1 0 1 1 1 0 3 1 4 -1 1 0 1 -1 1 0 1 -1 1 0 2 1 1 -1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 5 1 1 0 7 1 2 0 2 -1 1 0 4 1 1 0 1 1 1 -1 2 1 1 0 6 -1 1 0 1 -1 1 0 2 -1 2 0 2 1 1 0 11 -1 1 0 7 1 1 0 4 1 1 0 1 1 1 0 4 -1 1 0 2 1 2 0 1 1 1 0 8 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 1 1 -1 1 0 3 -1 1 0 4 1 1 0 1 -1 1 1 2 0 5 1 1 0 1 -1 2 0 1 -1 2 0 1 1 1 0 9 1 1 0 1 -1 1 1 2 0 1 -1 1 0 5 -1 1 0 2 -1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 1 1 1 0 1 -1 2 0 3 1 2 0 2 1 1 0 1 -1 1 0 2 1 1 0 2 -1 1 0 2 1 1 -1 2 0 3 -1 1 0 2 1 1 0 1 1 1 0 4 1 1 0 5 -1 3 0 3 -1 1 0 4 -1 1 1 2 0 4 1 2 0 1 1 2 0 1 -1 2 1 4 -1 2 0 1 -1 2 1 1 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 1 1 0 2 -1 1 0 4 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 0 3 1 3 0 2 -1 2 1 1 0 4 -1 3 0 1 1 1 0 1 1 1 -1 1 0 2 1 1 0 3 1 1 0 1 -1 1 0 4 1 1 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 1 1 0 5 1 2 0 1 -1 1 0 2 -1 1 0 5 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1 " });
    unpacked(there, new String[] { "1 12 0 96 " });
    unpacked(source, new String[] { "-1 12 0 31 1 1 0 2 1 2 0 1 1 1 0 5 -1 1 0 2 -1 2 0 2 1 1 0 1 1 1 0 2 1 2 0 4 -1 2 0 1 -1 1 0 3 -1 1 0 1 1 2 0 1 1 1 0 5 -1 1 0 2 -1 2 0 1 -1 1 0 10 " });
    unpacked(into, new String[] { "-1 12 0 96 " });
    unpacked(density, new String[] { "1 12 0 96 " });
    unpacked(body_next, new String[] { "-1 12 0 31 47 1 0 2 48 1 50 1 0 1 62 1 0 5 -47 1 0 2 -48 1 -50 1 0 1 1 1 65 1 0 1 68 1 0 2 69 1 80 1 0 4 -63 1 -65 1 0 1 -68 1 0 2 14 1 -80 1 0 1 84 1 86 1 0 7 -83 1 0 2 -84 1 -86 1 0 12 " });
    unpacked(body_head, new String[] { "43 1 " });
    unpacked(body_size, new String[] { "13 1 " });
    unpacked(gate, new String[] { "1 12 " });
    unpacked(across, new String[] { "191 1 1090 1 225 1 44 1 1267 1 402 1 1121 1 256 1 195 1 1094 1 229 1 48 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 -1248 1 48 1 264 1 -1068 1 228 1 -1068 1 228 2 -1284 1 12 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 2 264 1 228 5 12 2 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 1 -1248 1 264 1 228 1 -1068 1 228 1 -1068 1 228 1 12 1 -1284 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 " });
    unpacked(opposite, new String[] { "11 1 10 1 9 1 8 1 7 1 6 1 5 1 4 1 3 1 2 1 1 1 0 1 12 1284 " });
    unpacked(unit, new String[] { "-181 2 0 1 -181 1 0 1 -181 2 0 1 181 1 -181 1 181 1 0 1 181 1 0 1 -181 1 181 1 -181 1 362 1 181 2 -362 1 181 1 0 1 181 2 0 1 181 3 -362 1 181 1 -181 1 362 1 181 1 0 1 -181 1 " });
    unpacked(offset, new String[] { "-1 2 0 1 -1 1 0 1 -1 2 0 1 1 1 -1 1 1 1 0 1 1 1 0 1 -1 1 1 1 -1 1 2 1 1 2 -2 1 1 1 0 1 1 2 0 1 1 3 -2 1 1 1 -1 1 2 1 1 1 0 1 -1 1 " });
    unpacked(bright, new String[] { "1073741824 12 " });
    unpacked(mass, new String[] { "42 1 " });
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
      rule2();
      rule3();
      rule3_there();
      rule3_done();
      rule3_lose();
      rule3_return();
      rule3_held();
      rule3_newest();
      rule3_last();
      rule4();
      rule4_done();
      rule5();
      rule5_room();
      rule5_claim();
      rule5_ahead();
      rule5_step();
      rule5_land();
      rule5_lose();
      rule5_return();
      rule5_held();
      rule5_newest();
      rule5_last();
      rule5_moved();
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

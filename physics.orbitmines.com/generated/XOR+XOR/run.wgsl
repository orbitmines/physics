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
//
// One thread each of what a kernel is over, in this order every tick: begin rule0 rule0_there rule0_done rule0_coin rule0_pick rule0_take rule0_fold rule0_clear rule0_offered rule0_held rule0_newest rule0_last rule1 rule1_there rule1_land rule1_xland rule1_xback rule1_xdrop rule1_xclear rule2 rule3 rule3_done rule3_hand rule3_handdone rule3_lose rule3_return rule3_held rule3_newest rule3_last rule3_there rule4 rule4_done rule5 rule5_room rule5_claim rule5_ahead rule5_side rule5_claim2 rule5_ahead2 rule5_step rule5_land rule5_lose rule5_return rule5_held rule5_newest rule5_last rule5_moved rule5_turned
// S_ holds 34626 numbers and C 2702: active S+0, polarity S+1296, charge S+2592, bounced S+3888, trade_of S+5184, folds S+6480, came S+7776, struck S+9072, arriving S+10368, took S+11664, gave S+12960, offer S+14256, x_n S+15552, x_polarity S+16848, x_charge S+18144, arriving_polarity S+19440, put_polarity S+20736, wrote_polarity S+22032, arriving_charge S+23328, put_charge S+24624, wrote_charge S+25920, arriving_bounced S+27216, put_bounced S+28512, wrote_bounced S+29808, flip_polarity S+31104, flip_charge S+31116, there S+31128, source S+31236, into S+31344, density S+31452, met S+31560, made S+31668, made_at S+31776, grew_n S+31884, folded_at S+31992, last S+32100, newest S+32208, returning S+32316, lose S+32424, best S+32532, pick S+32640, landing S+32748, landing2 S+32856, body_next S+32964, body_next_new S+33072, fired S+33180, dropped S+33288, momentum S+34584, hold_p S+34587, was_p S+34590, owed_p S+34593, room_s S+34596, advance S+34598, turn_p S+34601, moved S+34604, stand S+34605, going S+34606, blocked S+34607, against S+34608, swing S+34609, on S+34610, body_head S+34611, body_size S+34612, gate S+34613, across C+0, opposite C+1296, unit C+2592, offset C+2628, bright C+2664, mass C+2676, weighs S+34625, moves C+2677, choose_polarity C+2678, choose_charge C+2690
const P: i32 = 108; const W: i32 = 12; const S: i32 = 1; const WAYS: i32 = 12; const FINE: i32 = 1;
struct Now { tick: i32, seed: i32, a: i32, b: i32 }
@group(0) @binding(0) var<storage, read_write> S_: array<atomic<i32>>;
@group(0) @binding(1) var<storage, read> C: array<i32>;
@group(0) @binding(2) var<uniform> U: Now;
fn mix_(x: u32) -> u32 { var h = x; h ^= h >> 16u; h *= 0x85ebca6bu; h ^= h >> 13u; h *= 0xc2b2ae35u; return h ^ (h >> 16u); }
fn rnd(k: i32, i: i32) -> i32 { return i32(mix_(mix_(mix_(u32(U.seed) + u32(U.tick) * 0x9e3779b1u) + u32(k) * 0x85ebca77u) ^ (u32(i) * 0xc2b2ae3du)) >> 1u); }
fn root(x: i32) -> i32 { if (x < 2) { return x; } var a = x; var b = x / 2 + 1; while (b < a) { a = b; b = (a + x / a) / 2; } return a; }

@compute @workgroup_size(64) fn begin(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  atomicStore(&S_[34610 + s], 1);
}

@compute @workgroup_size(64) fn rule0(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  var o: i32 = C[0 + r];
  if ((o > r)) {
    if (((atomicLoad(&S_[31128 + (r / W)]) == 1) && (atomicLoad(&S_[31128 + (o / W)]) == 1))) {
      var flip: i32 = (rnd(31, r) % 2);
      var a: i32 = select(o, r, (flip == 0));
      var b: i32 = select(r, o, (flip == 0));
      if (((atomicLoad(&S_[0 + a]) > 0) && (atomicLoad(&S_[0 + b]) > 0))) {
        if ((atomicLoad(&S_[1296 + a]) == atomicLoad(&S_[1296 + b]))) {
          atomicAdd(&S_[28512 + a], 1);
          atomicAdd(&S_[29808 + a], 1);
          atomicAdd(&S_[28512 + b], 1);
          atomicAdd(&S_[29808 + b], 1);
          var v0: i32 = C[0 + a];
          if ((v0 >= 0)) {
            var v1: i32 = (v0 / W);
            if ((atomicLoad(&S_[31128 + v1]) != 1)) {
              atomicStore(&S_[31128 + v1], 2);
            } else {
              atomicAdd(&S_[31884 + v1], 1);
              var v2: i32 = v1;
              for (var i: i32 = 0; i < 64; i++) {
                if ((v2 >= 0)) {
                  atomicAdd(&S_[31452 + v2], 1);
                  v2 = atomicLoad(&S_[31344 + v2]);
                }
              }
            }
          }
        } else {
          if (((atomicLoad(&S_[2592 + a]) + atomicLoad(&S_[2592 + b])) == 0)) {
            atomicAdd(&S_[11664 + a], 1);
            atomicAdd(&S_[11664 + b], 1);
            var v3: i32 = C[1296 + a];
            if (!(atomicLoad(&S_[0 + v3]) > 0)) {
              var v4: i32 = C[1296 + a];
              var v5: i32 = C[0 + v4];
              if ((v5 >= 0)) {
                var v6: i32 = (v5 / W);
                if ((atomicLoad(&S_[31128 + v6]) != 1)) {
                  atomicStore(&S_[31128 + v6], 2);
                } else {
                  atomicAdd(&S_[31884 + v6], 1);
                  var v7: i32 = v6;
                  for (var i: i32 = 0; i < 64; i++) {
                    if ((v7 >= 0)) {
                      atomicAdd(&S_[31452 + v7], 1);
                      v7 = atomicLoad(&S_[31344 + v7]);
                    }
                  }
                }
              }
            }
            var v8: i32 = C[1296 + b];
            if (!(atomicLoad(&S_[0 + v8]) > 0)) {
              var v9: i32 = C[1296 + b];
              var v10: i32 = C[0 + v9];
              if ((v10 >= 0)) {
                var v11: i32 = (v10 / W);
                if ((atomicLoad(&S_[31128 + v11]) != 1)) {
                  atomicStore(&S_[31128 + v11], 2);
                } else {
                  atomicAdd(&S_[31884 + v11], 1);
                  var v12: i32 = v11;
                  for (var i: i32 = 0; i < 64; i++) {
                    if ((v12 >= 0)) {
                      atomicAdd(&S_[31452 + v12], 1);
                      v12 = atomicLoad(&S_[31344 + v12]);
                    }
                  }
                }
              }
            }
            var v13: i32 = (a / W);
            var v14: i32 = (b / W);
            atomicAdd(&S_[6480 + a], 1);
            atomicStore(&S_[9072 + a], (U.tick + 1));
            atomicAdd(&S_[31560 + v13], 1);
            atomicAdd(&S_[31560 + v14], 1);
            if (((atomicLoad(&S_[31344 + v13]) < 0) && (atomicLoad(&S_[31344 + v14]) < 0))) {
              atomicStore(&S_[14256 + a], (1 + rnd(30, r)));
            }
          } else {
            atomicAdd(&S_[28512 + a], 1);
            atomicAdd(&S_[29808 + a], 1);
            atomicAdd(&S_[28512 + b], 1);
            atomicAdd(&S_[29808 + b], 1);
            var v15: i32 = C[0 + a];
            if ((v15 >= 0)) {
              var v16: i32 = (v15 / W);
              if ((atomicLoad(&S_[31128 + v16]) != 1)) {
                atomicStore(&S_[31128 + v16], 2);
              } else {
                atomicAdd(&S_[31884 + v16], 1);
                var v17: i32 = v16;
                for (var i: i32 = 0; i < 64; i++) {
                  if ((v17 >= 0)) {
                    atomicAdd(&S_[31452 + v17], 1);
                    v17 = atomicLoad(&S_[31344 + v17]);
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

@compute @workgroup_size(64) fn rule0_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[31128 + n]) == 2)) {
    atomicStore(&S_[31128 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule0_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if (((atomicLoad(&S_[11664 + r]) > 0) || (atomicLoad(&S_[12960 + r]) > 0))) {
    atomicStore(&S_[0 + r], select(1, 0, (atomicLoad(&S_[11664 + r]) > 0)));
    atomicStore(&S_[11664 + r], 0);
    atomicStore(&S_[12960 + r], 0);
  }
  if ((atomicLoad(&S_[22032 + r]) > 0)) {
    atomicStore(&S_[1296 + r], max((-1), min(1, atomicLoad(&S_[20736 + r]))));
    atomicStore(&S_[20736 + r], 0);
    atomicStore(&S_[22032 + r], 0);
  }
  if ((atomicLoad(&S_[25920 + r]) > 0)) {
    atomicStore(&S_[2592 + r], max((-1), min(1, atomicLoad(&S_[24624 + r]))));
    atomicStore(&S_[24624 + r], 0);
    atomicStore(&S_[25920 + r], 0);
  }
  if ((atomicLoad(&S_[29808 + r]) > 0)) {
    atomicStore(&S_[3888 + r], max(0, min(1, atomicLoad(&S_[28512 + r]))));
    atomicStore(&S_[28512 + r], 0);
    atomicStore(&S_[29808 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[1296 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[2592 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[3888 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule0_coin(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[14256 + r]) > 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((u != v)) {
      atomicMax(&S_[32532 + u], atomicLoad(&S_[14256 + r]));
      atomicMax(&S_[32532 + v], atomicLoad(&S_[14256 + r]));
    }
  }
}

@compute @workgroup_size(64) fn rule0_pick(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[14256 + r]) > 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((atomicLoad(&S_[32532 + u]) == atomicLoad(&S_[14256 + r]))) {
      atomicMax(&S_[32640 + u], (r + 1));
    }
    if ((atomicLoad(&S_[32532 + v]) == atomicLoad(&S_[14256 + r]))) {
      atomicMax(&S_[32640 + v], (r + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule0_take(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var r: i32 = (atomicLoad(&S_[32640 + n]) - 1);
  if ((r >= 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((((n == u) && (atomicLoad(&S_[32640 + v]) == (r + 1))) && (u != v))) {
      var body: i32 = atomicLoad(&S_[31236 + v]);
      var free: i32 = 1;
      if ((body >= 0)) {
        free = 0;
        if ((atomicLoad(&S_[31236 + u]) != body)) {
          var dd: i32 = (r - ((r / W) * W));
          atomicSub(&S_[34584 + (body * 3)], C[2628 + (dd * 3)]);
          atomicSub(&S_[34584 + ((body * 3) + 1)], C[2628 + ((dd * 3) + 1)]);
          atomicSub(&S_[34584 + ((body * 3) + 2)], C[2628 + ((dd * 3) + 2)]);
        }
      }
      if ((free == 1)) {
        atomicStore(&S_[32748 + n], (v + 1));
      }
    }
  }
}

@compute @workgroup_size(64) fn rule0_fold(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var v: i32 = (atomicLoad(&S_[32748 + n]) - 1);
  if ((v >= 0)) {
    atomicStore(&S_[31344 + v], n);
    atomicStore(&S_[31992 + v], U.tick);
    atomicAdd(&S_[31452 + n], atomicLoad(&S_[31452 + v]));
    if ((atomicLoad(&S_[31236 + v]) >= 0)) {
      atomicStore(&S_[31236 + n], atomicLoad(&S_[31236 + v]));
      atomicStore(&S_[31236 + v], (-1));
    }
  }
}

@compute @workgroup_size(64) fn rule0_clear(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[32532 + n], 0);
  atomicStore(&S_[32640 + n], 0);
  atomicStore(&S_[32748 + n], 0);
}

@compute @workgroup_size(64) fn rule0_offered(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[14256 + r], 0);
}

@compute @workgroup_size(64) fn rule0_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[32100 + n], 0);
  atomicStore(&S_[32208 + n], 0);
}

@compute @workgroup_size(64) fn rule0_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[31344 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[32208 + k], (atomicLoad(&S_[31992 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule0_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[31344 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[32208 + k]) == (atomicLoad(&S_[31992 + n]) + 1))) {
      atomicMax(&S_[32100 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule1(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[31128 + (r / W)]) == 1)) {
    if ((atomicLoad(&S_[0 + r]) > 0)) {
      var v0: i32 = select(0, 1, (atomicLoad(&S_[3888 + r]) == 1));
      var v1: i32 = C[1296 + r];
      var v2: i32 = C[0 + v1];
      var v3: i32 = select((-1), C[1296 + max(v2, 0)], (v2 >= 0));
      var v5: i32 = (r / W);
      var v6: i32 = (r - (v5 * W));
      var v4: i32 = r;
      if ((atomicLoad(&S_[2592 + r]) != 0)) {
        var v7: i32 = 0;
        var v8: i32 = 0;
        var v9: i32 = 0;
        for (var v14: i32 = 0; v14 < W; v14++) {
          var v13: i32 = ((v5 * W) + v14);
          if (((v14 != v6) && (atomicLoad(&S_[0 + v13]) > 0))) {
            if ((0 == 1)) {
              v9 = (v9 + (atomicLoad(&S_[1296 + v13]) * 256));
            } else {
              v7 = (v7 + (atomicLoad(&S_[1296 + v13]) * C[2592 + (v14 * 3)]));
              v8 = (v8 + (atomicLoad(&S_[1296 + v13]) * C[2592 + ((v14 * 3) + 1)]));
              v9 = (v9 + (atomicLoad(&S_[1296 + v13]) * C[2592 + ((v14 * 3) + 2)]));
            }
          }
        }
        var v10: i32 = root((((v7 * v7) + (v8 * v8)) + (v9 * v9)));
        if (((rnd(32, r) % 256) < v10)) {
          var ux: i32 = C[2592 + (v6 * 3)];
          var uy: i32 = C[2592 + ((v6 * 3) + 1)];
          var uz: i32 = C[2592 + ((v6 * 3) + 2)];
          var cx: i32 = (atomicLoad(&S_[2592 + r]) * ((uy * v9) - (uz * v8)));
          var cy: i32 = (atomicLoad(&S_[2592 + r]) * ((uz * v7) - (ux * v9)));
          var cz: i32 = (atomicLoad(&S_[2592 + r]) * ((ux * v8) - (uy * v7)));
          var v11: i32 = (-100000);
          var v12: i32 = 0;
          var v15: i32 = 0;
          for (var e2: i32 = 0; e2 < W; e2++) {
            var ex: i32 = C[2592 + (e2 * 3)];
            var ey: i32 = C[2592 + ((e2 * 3) + 1)];
            var ez: i32 = C[2592 + ((e2 * 3) + 2)];
            var over: i32 = (((ex * cx) + (ey * cy)) + (ez * cz));
            var along: i32 = (((ex * ux) + (ey * uy)) + (ez * uz));
            if ((((e2 != v6) && (over > 0)) && (C[0 + ((v5 * W) + e2)] >= 0))) {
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
      var v16: i32 = C[0 + v4];
      var v17: i32 = select((-1), C[1296 + max(v16, 0)], (v16 >= 0));
      var v18: i32 = select(v17, v3, (v0 == 1));
      if ((v18 >= 0)) {
        atomicAdd(&S_[10368 + v18], atomicLoad(&S_[0 + r]));
        atomicMax(&S_[7776 + v18], (r + 1));
        atomicAdd(&S_[19440 + v18], atomicLoad(&S_[1296 + r]));
        atomicAdd(&S_[23328 + v18], atomicLoad(&S_[2592 + r]));
        var v19: i32 = (v18 / W);
        if ((atomicLoad(&S_[31128 + v19]) != 1)) {
          atomicStore(&S_[31128 + v19], 2);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule1_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[31128 + n]) == 2)) {
    atomicStore(&S_[31128 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule1_land(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[0 + r], min(atomicLoad(&S_[10368 + r]), 1));
  var an_: i32 = atomicLoad(&S_[10368 + r]);
  var ap_: i32 = atomicLoad(&S_[19440 + r]);
  var aq_: i32 = atomicLoad(&S_[23328 + r]);
  atomicStore(&S_[1296 + r], select(0, max((-1), min(1, atomicLoad(&S_[19440 + r]))), (atomicLoad(&S_[0 + r]) > 0)));
  atomicStore(&S_[16848 + r], select(0, (atomicLoad(&S_[19440 + r]) - atomicLoad(&S_[1296 + r])), (atomicLoad(&S_[0 + r]) > 0)));
  atomicStore(&S_[19440 + r], 0);
  if ((atomicLoad(&S_[1296 + r]) == 0)) {
    atomicStore(&S_[0 + r], 0);
  }
  atomicStore(&S_[2592 + r], select(0, max((-1), min(1, atomicLoad(&S_[23328 + r]))), (atomicLoad(&S_[0 + r]) > 0)));
  atomicStore(&S_[18144 + r], select(0, (atomicLoad(&S_[23328 + r]) - atomicLoad(&S_[2592 + r])), (atomicLoad(&S_[0 + r]) > 0)));
  atomicStore(&S_[23328 + r], 0);
  atomicStore(&S_[3888 + r], 0);
  atomicStore(&S_[15552 + r], select((0 - atomicLoad(&S_[16848 + r])), atomicLoad(&S_[16848 + r]), (atomicLoad(&S_[16848 + r]) > 0)));
  if ((an_ >= 2)) {
    var pa_: i32 = select((0 - ap_), ap_, (ap_ > 0));
    var qa_: i32 = select((0 - aq_), aq_, (aq_ > 0));
    var m_: i32 = select(qa_, pa_, (pa_ > qa_));
    if ((((m_ - pa_) % 2) != 0)) {
      m_ = (m_ + 1);
    }
    if ((m_ == 0)) {
      atomicStore(&S_[0 + r], 0);
      atomicStore(&S_[1296 + r], 0);
      atomicStore(&S_[2592 + r], 0);
      atomicStore(&S_[16848 + r], 0);
      atomicStore(&S_[18144 + r], 0);
      atomicStore(&S_[15552 + r], 0);
    } else {
      atomicStore(&S_[0 + r], 1);
      atomicStore(&S_[1296 + r], select(select(select((-1), 1, ((rnd(4091, r) % 2) == 0)), (-1), (ap_ < 0)), 1, (ap_ > 0)));
      var cs_: i32 = select(select(0, (-1), (aq_ < 0)), 1, (aq_ > 0));
      atomicStore(&S_[2592 + r], select(select(0, cs_, ((rnd(4092, r) % 2) == 0)), cs_, (qa_ == m_)));
      atomicStore(&S_[16848 + r], (ap_ - atomicLoad(&S_[1296 + r])));
      atomicStore(&S_[18144 + r], (aq_ - atomicLoad(&S_[2592 + r])));
      atomicStore(&S_[15552 + r], (m_ - 1));
    }
  }
  atomicStore(&S_[10368 + r], 0);
}

@compute @workgroup_size(64) fn rule1_xland(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  for (var d: i32 = 0; d < W; d++) {
    var o: i32 = ((n * W) + d);
    if ((atomicLoad(&S_[15552 + o]) > 0)) {
      var pr_: i32 = atomicLoad(&S_[16848 + o]);
      var qr_: i32 = atomicLoad(&S_[18144 + o]);
      var left_: i32 = atomicLoad(&S_[15552 + o]);
      for (var j: i32 = 0; j < W; j++) {
        if ((left_ > 0)) {
          var k: i32 = 0;
          var to: i32 = (-1);
          for (var e: i32 = 0; e < W; e++) {
            var t: i32 = ((n * W) + e);
            if (((atomicLoad(&S_[0 + t]) == 0) && (C[0 + t] >= 0))) {
              k = (k + 1);
              if (((rnd((4093 + j), ((o * W) + e)) % k) == 0)) {
                to = t;
              }
            }
          }
          if ((to >= 0)) {
            atomicStore(&S_[0 + to], 1);
            atomicStore(&S_[1296 + to], select(1, (-1), (pr_ < 0)));
            pr_ = (pr_ - atomicLoad(&S_[1296 + to]));
            atomicStore(&S_[2592 + to], select(select(0, (-1), (qr_ < 0)), 1, (qr_ > 0)));
            qr_ = (qr_ - atomicLoad(&S_[2592 + to]));
            left_ = (left_ - 1);
          }
        }
      }
      atomicStore(&S_[15552 + o], left_);
      atomicStore(&S_[16848 + o], pr_);
      atomicStore(&S_[18144 + o], qr_);
    }
  }
}

@compute @workgroup_size(64) fn rule1_xback(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  var xb_: i32 = C[0 + r];
  if ((xb_ >= 0)) {
    var o: i32 = C[1296 + xb_];
    if (((atomicLoad(&S_[15552 + o]) > 0) && (atomicLoad(&S_[0 + r]) == 0))) {
      atomicStore(&S_[0 + r], 1);
      atomicStore(&S_[1296 + r], select(1, (-1), (atomicLoad(&S_[16848 + o]) < 0)));
      atomicSub(&S_[16848 + o], atomicLoad(&S_[1296 + r]));
      atomicStore(&S_[2592 + r], select(select(0, (-1), (atomicLoad(&S_[18144 + o]) < 0)), 1, (atomicLoad(&S_[18144 + o]) > 0)));
      atomicSub(&S_[18144 + o], atomicLoad(&S_[2592 + r]));
      atomicSub(&S_[15552 + o], 1);
    }
  }
}

@compute @workgroup_size(64) fn rule1_xdrop(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[15552 + r]) > 0)) {
    atomicAdd(&S_[33288 + r], atomicLoad(&S_[15552 + r]));
  }
}

@compute @workgroup_size(64) fn rule1_xclear(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[15552 + r], 0);
  atomicStore(&S_[16848 + r], 0);
  atomicStore(&S_[18144 + r], 0);
}

@compute @workgroup_size(64) fn rule2(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[31128 + n]) == 1)) {
    var off: i32 = (rnd(60, n) % 33);
    var pick: i32 = (rnd(61, n) % 16);
    var st: i32 = 1;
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
    for (var j: i32 = 0; j < 33; j++) {
      var k: i32 = (((j * st) + off) % 33);
      if ((pick >= 8)) {
        k = ((33 - 1) - k);
      }
      var a: i32 = ((n * W) + atomicLoad(&S_[5184 + (k * 4)]));
      var b: i32 = ((n * W) + atomicLoad(&S_[5184 + ((k * 4) + 1)]));
      var e: i32 = ((n * W) + atomicLoad(&S_[5184 + ((k * 4) + 2)]));
      var f: i32 = ((n * W) + atomicLoad(&S_[5184 + ((k * 4) + 3)]));
      if (((((atomicLoad(&S_[0 + a]) > 0) && (atomicLoad(&S_[0 + b]) > 0)) && (atomicLoad(&S_[0 + e]) == 0)) && (atomicLoad(&S_[0 + f]) == 0))) {
        if (((rnd(59, ((n * 33) + k)) % 2) == 0)) {
          atomicStore(&S_[0 + a], 0);
          atomicStore(&S_[0 + b], 0);
          atomicStore(&S_[0 + e], 1);
          atomicStore(&S_[0 + f], 1);
          atomicStore(&S_[1296 + e], atomicLoad(&S_[1296 + a]));
          atomicStore(&S_[1296 + f], atomicLoad(&S_[1296 + b]));
          atomicStore(&S_[1296 + a], 0);
          atomicStore(&S_[1296 + b], 0);
          atomicStore(&S_[2592 + e], atomicLoad(&S_[2592 + a]));
          atomicStore(&S_[2592 + f], atomicLoad(&S_[2592 + b]));
          atomicStore(&S_[2592 + a], 0);
          atomicStore(&S_[2592 + b], 0);
          atomicStore(&S_[3888 + e], atomicLoad(&S_[3888 + a]));
          atomicStore(&S_[3888 + f], atomicLoad(&S_[3888 + b]));
          atomicStore(&S_[3888 + a], 0);
          atomicStore(&S_[3888 + b], 0);
        }
      } else {
        if (((((atomicLoad(&S_[0 + a]) == 0) && (atomicLoad(&S_[0 + b]) == 0)) && (atomicLoad(&S_[0 + e]) > 0)) && (atomicLoad(&S_[0 + f]) > 0))) {
          if (((rnd(59, ((n * 33) + k)) % 2) == 0)) {
            atomicStore(&S_[0 + a], 1);
            atomicStore(&S_[0 + b], 1);
            atomicStore(&S_[0 + e], 0);
            atomicStore(&S_[0 + f], 0);
            atomicStore(&S_[1296 + a], atomicLoad(&S_[1296 + e]));
            atomicStore(&S_[1296 + b], atomicLoad(&S_[1296 + f]));
            atomicStore(&S_[1296 + e], 0);
            atomicStore(&S_[1296 + f], 0);
            atomicStore(&S_[2592 + a], atomicLoad(&S_[2592 + e]));
            atomicStore(&S_[2592 + b], atomicLoad(&S_[2592 + f]));
            atomicStore(&S_[2592 + e], 0);
            atomicStore(&S_[2592 + f], 0);
            atomicStore(&S_[3888 + a], atomicLoad(&S_[3888 + e]));
            atomicStore(&S_[3888 + b], atomicLoad(&S_[3888 + f]));
            atomicStore(&S_[3888 + e], 0);
            atomicStore(&S_[3888 + f], 0);
          }
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if (((atomicLoad(&S_[31128 + n]) == 1) && (1 == 1))) {
    var ok: i32 = 1;
    var any: i32 = 0;
    for (var d: i32 = 0; d < W; d++) {
      var r: i32 = ((n * W) + d);
      var b: i32 = C[1296 + r];
      if (((atomicLoad(&S_[0 + r]) == 0) && (atomicLoad(&S_[0 + b]) == 0))) {
        any = 1;
        var q: i32 = C[0 + r];
        if (((q >= 0) && (atomicLoad(&S_[31128 + (q / W)]) == 1))) {
          if ((atomicLoad(&S_[0 + C[1296 + q]]) > 0)) {
            ok = 0;
          }
        }
      }
    }
    if (((ok == 1) && (any == 1))) {
      for (var d: i32 = 0; d < W; d++) {
        var r: i32 = ((n * W) + d);
        var b: i32 = C[1296 + r];
        if (((atomicLoad(&S_[0 + r]) == 0) && (atomicLoad(&S_[0 + b]) == 0))) {
          var q: i32 = C[0 + r];
          if (((q >= 0) && (atomicLoad(&S_[31128 + (q / W)]) == 1))) {
            atomicAdd(&S_[12960 + C[1296 + q]], 1);
            atomicAdd(&S_[20736 + C[1296 + q]], (select((-1), 1, ((rnd(78, min(r, b)) % 2) == 0)) * select((-1), 1, (r < b))));
          }
        }
      }
      if ((0 == 0)) {
        for (var v0: i32 = 0; v0 < W; v0++) {
          var v1: i32 = ((n * W) + v0);
          atomicStore(&S_[6480 + v1], 0);
        }
        var v2: i32 = select(n, (atomicLoad(&S_[32100 + n]) - 1), (atomicLoad(&S_[31344 + n]) < 0));
        if ((v2 >= 0)) {
          atomicStore(&S_[32316 + v2], 1);
        } else {
          var v3: i32 = (-1);
          for (var v4: i32 = 0; v4 < W; v4++) {
            var v5: i32 = ((n * W) + v4);
            var v6: i32 = C[0 + v5];
            if (((v3 < 0) && (v6 >= 0))) {
              var v7: i32 = (v6 / W);
              if ((atomicLoad(&S_[31128 + v7]) != 1)) {
                v3 = v7;
              }
            }
          }
          if ((v3 >= 0)) {
            atomicStore(&S_[31128 + v3], 2);
          } else {
            atomicAdd(&S_[31452 + n], 1);
          }
        }
        atomicAdd(&S_[31668 + n], 1);
        atomicStore(&S_[31776 + n], (U.tick + 1));
      }
      atomicStore(&S_[33180 + n], 1);
    }
  }
}

@compute @workgroup_size(64) fn rule3_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[12960 + r]) > 0)) {
    atomicStore(&S_[0 + r], 1);
    atomicStore(&S_[12960 + r], 0);
    atomicStore(&S_[2592 + r], 0);
    atomicStore(&S_[3888 + r], 0);
    atomicStore(&S_[1296 + r], select(select(select((-1), 1, ((rnd(79, r) % 2) == 0)), (-1), (atomicLoad(&S_[20736 + r]) < 0)), 1, (atomicLoad(&S_[20736 + r]) > 0)));
    atomicStore(&S_[20736 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule3_hand(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[33180 + n]) == 1)) {
    atomicStore(&S_[33180 + n], 0);
    var v0: i32 = 0;
    for (var v1: i32 = 0; v1 < W; v1++) {
      var v2: i32 = ((n * W) + v1);
      var v3: i32 = C[0 + v2];
      var v4: i32 = select((-1), (v3 / W), (v3 >= 0));
      if (((((v2 - ((v2 / W) * W)) >= WAYS) && !(atomicLoad(&S_[0 + v2]) > 0)) && (v4 >= 0))) {
        v0 = (v0 + 1);
      }
    }
    var v5: i32 = 0;
    for (var v6: i32 = 0; v6 < W; v6++) {
      var v7: i32 = ((n * W) + v6);
      var v8: i32 = C[0 + v7];
      var v9: i32 = select((-1), (v8 / W), (v8 >= 0));
      if (((!((v7 - ((v7 / W) * W)) >= WAYS) && !(atomicLoad(&S_[0 + v7]) > 0)) && (v9 >= 0))) {
        v5 = (v5 + 1);
      }
    }
    var v10: i32 = min(v0, v5);
    var v11: i32 = 0;
    for (var v12: i32 = 0; v12 < W; v12++) {
      var v13: i32 = ((n * W) + v12);
      var v14: i32 = C[0 + v13];
      var v15: i32 = select((-1), (v14 / W), (v14 >= 0));
      if (((((v13 - ((v13 / W) * W)) >= WAYS) && !(atomicLoad(&S_[0 + v13]) > 0)) && (v15 >= 0))) {
        v11 = (v11 + 1);
      }
    }
    var v16: i32 = (rnd(64, n) % max(1, v11));
    var v17: i32 = 0;
    for (var v18: i32 = 0; v18 < W; v18++) {
      var v19: i32 = ((n * W) + v18);
      var v20: i32 = C[0 + v19];
      var v21: i32 = select((-1), (v20 / W), (v20 >= 0));
      if (((!((v19 - ((v19 / W) * W)) >= WAYS) && !(atomicLoad(&S_[0 + v19]) > 0)) && (v21 >= 0))) {
        v17 = (v17 + 1);
      }
    }
    var v22: i32 = (rnd(65, n) % max(1, v17));
    var v23: i32 = 0;
    for (var v24: i32 = 0; v24 < W; v24++) {
      var v25: i32 = ((n * W) + v24);
      var v26: i32 = C[0 + v25];
      var v27: i32 = select((-1), (v26 / W), (v26 >= 0));
      if (((((v25 - ((v25 / W) * W)) >= WAYS) && !(atomicLoad(&S_[0 + v25]) > 0)) && (v27 >= 0))) {
        if (((((v23 - v16) + v11) % max(1, v11)) < v10)) {
          atomicAdd(&S_[12960 + v25], 1);
        }
        v23 = (v23 + 1);
      }
    }
    var v28: i32 = 0;
    for (var v29: i32 = 0; v29 < W; v29++) {
      var v30: i32 = ((n * W) + v29);
      var v31: i32 = C[0 + v30];
      var v32: i32 = select((-1), (v31 / W), (v31 >= 0));
      if (((((v30 - ((v30 / W) * W)) >= WAYS) && !(atomicLoad(&S_[0 + v30]) > 0)) && (v32 >= 0))) {
        if (((((v28 - v16) + v11) % max(1, v11)) < v10)) {
          atomicAdd(&S_[20736 + v30], 1);
          atomicAdd(&S_[22032 + v30], 1);
        }
        v28 = (v28 + 1);
      }
    }
    var v33: i32 = 0;
    for (var v34: i32 = 0; v34 < W; v34++) {
      var v35: i32 = ((n * W) + v34);
      var v36: i32 = C[0 + v35];
      var v37: i32 = select((-1), (v36 / W), (v36 >= 0));
      if (((!((v35 - ((v35 / W) * W)) >= WAYS) && !(atomicLoad(&S_[0 + v35]) > 0)) && (v37 >= 0))) {
        if (((((v33 - v22) + v17) % max(1, v17)) < v10)) {
          atomicAdd(&S_[12960 + v35], 1);
        }
        v33 = (v33 + 1);
      }
    }
    var v38: i32 = (-1);
    var v39: i32 = 0;
    for (var v40: i32 = 0; v40 < W; v40++) {
      var v41: i32 = ((n * W) + v40);
      var v42: i32 = C[0 + v41];
      var v43: i32 = select((-1), (v42 / W), (v42 >= 0));
      if (((!((v41 - ((v41 / W) * W)) >= WAYS) && !(atomicLoad(&S_[0 + v41]) > 0)) && (v43 >= 0))) {
        if (((((v39 - v22) + v17) % max(1, v17)) < v10)) {
          atomicAdd(&S_[20736 + v41], v38);
          atomicAdd(&S_[22032 + v41], 1);
        }
        v39 = (v39 + 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3_handdone(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if (((atomicLoad(&S_[11664 + r]) > 0) || (atomicLoad(&S_[12960 + r]) > 0))) {
    atomicStore(&S_[0 + r], select(1, 0, (atomicLoad(&S_[11664 + r]) > 0)));
    atomicStore(&S_[11664 + r], 0);
    atomicStore(&S_[12960 + r], 0);
  }
  if ((atomicLoad(&S_[22032 + r]) > 0)) {
    atomicStore(&S_[1296 + r], max((-1), min(1, atomicLoad(&S_[20736 + r]))));
    atomicStore(&S_[20736 + r], 0);
    atomicStore(&S_[22032 + r], 0);
  }
  if ((atomicLoad(&S_[25920 + r]) > 0)) {
    atomicStore(&S_[2592 + r], max((-1), min(1, atomicLoad(&S_[24624 + r]))));
    atomicStore(&S_[24624 + r], 0);
    atomicStore(&S_[25920 + r], 0);
  }
  if ((atomicLoad(&S_[29808 + r]) > 0)) {
    atomicStore(&S_[3888 + r], max(0, min(1, atomicLoad(&S_[28512 + r]))));
    atomicStore(&S_[28512 + r], 0);
    atomicStore(&S_[29808 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule3_lose(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[32316 + n]) == 1)) {
    var k: i32 = atomicLoad(&S_[31344 + n]);
    var on: i32 = select(0, 1, (k >= 0));
    for (var i: i32 = 0; i < 64; i++) {
      if ((on == 1)) {
        atomicAdd(&S_[32424 + k], atomicLoad(&S_[31452 + n]));
        if (((atomicLoad(&S_[32316 + k]) == 1) || (atomicLoad(&S_[31344 + k]) < 0))) {
          on = 0;
        } else {
          k = atomicLoad(&S_[31344 + k]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3_return(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicSub(&S_[31452 + n], atomicLoad(&S_[32424 + n]));
  atomicStore(&S_[32424 + n], 0);
  if ((atomicLoad(&S_[32316 + n]) == 1)) {
    atomicStore(&S_[31344 + n], (-1));
    atomicStore(&S_[32316 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule3_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[32100 + n], 0);
  atomicStore(&S_[32208 + n], 0);
}

@compute @workgroup_size(64) fn rule3_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[31344 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[32208 + k], (atomicLoad(&S_[31992 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule3_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[31344 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[32208 + k]) == (atomicLoad(&S_[31992 + n]) + 1))) {
      atomicMax(&S_[32100 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule3_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[31128 + n]) == 2)) {
    atomicStore(&S_[31128 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule4(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[31128 + (r / W)]) == 1)) {
    var v0: i32 = (r / W);
    var v1: i32 = atomicLoad(&S_[31236 + v0]);
    var v2: i32 = 0;
    if ((v1 >= 0)) {
      if ((((atomicLoad(&S_[34610 + v1]) > 0) && (atomicLoad(&S_[34613 + (((v1 * W) + r) - (v0 * W))]) > 0)) && (rnd(80, r) < C[2664 + (((v1 * W) + r) - (v0 * W))]))) {
        v2 = 1;
      }
    }
    var v3: i32 = (r / W);
    var v4: i32 = atomicLoad(&S_[31236 + v3]);
    if (((v2 == 1) && ((rnd(81, atomicLoad(&S_[34611 + max(v4, 0)])) / 2097152) < atomicLoad(&S_[34605 + v4])))) {
      var v5: i32 = (r / W);
      var v6: i32 = atomicLoad(&S_[31236 + v5]);
      if ((r >= 0)) {
        if (!(atomicLoad(&S_[0 + r]) > 0)) {
          atomicAdd(&S_[12960 + r], 1);
          var v7: i32 = select(0, (C[2678 + ((max(v6, 0) * W) + (r - ((r / W) * W)))] * (1 - (2 * atomicLoad(&S_[31104 + ((max(v6, 0) * W) + (r - ((r / W) * W)))])))), (v6 >= 0));
          atomicAdd(&S_[20736 + r], v7);
          atomicAdd(&S_[22032 + r], 1);
          var v8: i32 = select(0, (C[2690 + ((max(v6, 0) * W) + (r - ((r / W) * W)))] * (1 - (2 * atomicLoad(&S_[31116 + ((max(v6, 0) * W) + (r - ((r / W) * W)))])))), (v6 >= 0));
          atomicAdd(&S_[24624 + r], v8);
          atomicAdd(&S_[25920 + r], 1);
        }
        var v9: i32 = (r - ((r / W) * W));
        if ((v6 >= 0)) {
          atomicSub(&S_[34584 + ((v6 * 3) + 0)], C[2628 + ((v9 * 3) + 0)]);
          atomicSub(&S_[34590 + ((v6 * 3) + 0)], C[2628 + ((v9 * 3) + 0)]);
          atomicSub(&S_[34584 + ((v6 * 3) + 1)], C[2628 + ((v9 * 3) + 1)]);
          atomicSub(&S_[34590 + ((v6 * 3) + 1)], C[2628 + ((v9 * 3) + 1)]);
          atomicSub(&S_[34584 + ((v6 * 3) + 2)], C[2628 + ((v9 * 3) + 2)]);
          atomicSub(&S_[34590 + ((v6 * 3) + 2)], C[2628 + ((v9 * 3) + 2)]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule4_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if (((atomicLoad(&S_[11664 + r]) > 0) || (atomicLoad(&S_[12960 + r]) > 0))) {
    atomicStore(&S_[0 + r], select(1, 0, (atomicLoad(&S_[11664 + r]) > 0)));
    atomicStore(&S_[11664 + r], 0);
    atomicStore(&S_[12960 + r], 0);
  }
  if ((atomicLoad(&S_[22032 + r]) > 0)) {
    atomicStore(&S_[1296 + r], max((-1), min(1, atomicLoad(&S_[20736 + r]))));
    atomicStore(&S_[20736 + r], 0);
    atomicStore(&S_[22032 + r], 0);
  }
  if ((atomicLoad(&S_[25920 + r]) > 0)) {
    atomicStore(&S_[2592 + r], max((-1), min(1, atomicLoad(&S_[24624 + r]))));
    atomicStore(&S_[24624 + r], 0);
    atomicStore(&S_[25920 + r], 0);
  }
  if ((atomicLoad(&S_[29808 + r]) > 0)) {
    atomicStore(&S_[3888 + r], max(0, min(1, atomicLoad(&S_[28512 + r]))));
    atomicStore(&S_[28512 + r], 0);
    atomicStore(&S_[29808 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[1296 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[2592 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[3888 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule5(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  atomicStore(&S_[34604 + s], 0);
  atomicStore(&S_[34606 + s], 0);
  atomicStore(&S_[34607 + s], 0);
  atomicStore(&S_[34608 + s], 0);
  atomicStore(&S_[34609 + s], 0);
  var k: i32 = atomicLoad(&S_[34611 + s]);
  var seen: i32 = 0;
  var fired: i32 = 0;
  var grew: i32 = 0;
  for (var i: i32 = 0; i < atomicLoad(&S_[34612 + s]); i++) {
    if ((k >= 0)) {
      for (var d: i32 = 0; d < W; d++) {
        var o: i32 = C[0 + ((k * W) + d)];
        if ((o >= 0)) {
          var q: i32 = (o / W);
          if ((atomicLoad(&S_[31236 + q]) != s)) {
            seen = (seen + 1);
            if ((atomicLoad(&S_[31776 + q]) == (U.tick + 1))) {
              fired = (fired + 1);
            }
            grew = (grew + atomicLoad(&S_[31884 + q]));
          }
        }
      }
      k = atomicLoad(&S_[32964 + k]);
    }
  }
  atomicStore(&S_[34596 + (s * 2)], ((atomicLoad(&S_[34596 + (s * 2)]) - (atomicLoad(&S_[34596 + (s * 2)]) / 256)) + ((fired * 4096) / max(1, seen))));
  atomicStore(&S_[34596 + ((s * 2) + 1)], ((atomicLoad(&S_[34596 + ((s * 2) + 1)]) - (atomicLoad(&S_[34596 + ((s * 2) + 1)]) / 256)) + ((grew * 4096) / max(1, seen))));
  var a0: i32 = (((atomicLoad(&S_[34596 + (s * 2)]) / 256) * (atomicLoad(&S_[34596 + ((s * 2) + 1)]) / 256)) / (4096 * 3));
  for (var i: i32 = 0; i < 3; i++) {
    var kick: i32 = (atomicLoad(&S_[34584 + ((s * 3) + i)]) - atomicLoad(&S_[34590 + ((s * 3) + i)]));
    atomicStore(&S_[34587 + ((s * 3) + i)], ((atomicLoad(&S_[34587 + ((s * 3) + i)]) - (atomicLoad(&S_[34587 + ((s * 3) + i)]) / 256)) + (max((-64), min(64, kick)) * 4096)));
  }
  var hx: i32 = max((-26000), min(26000, (atomicLoad(&S_[34587 + (s * 3)]) / 256)));
  var hy: i32 = max((-26000), min(26000, (atomicLoad(&S_[34587 + ((s * 3) + 1)]) / 256)));
  var hz: i32 = max((-26000), min(26000, (atomicLoad(&S_[34587 + ((s * 3) + 2)]) / 256)));
  var g: i32 = root((((hx * hx) + (hy * hy)) + (hz * hz)));
  var nu: i32 = 0;
  if (((g > 0) && (atomicLoad(&S_[34625 + s]) > 0))) {
    var t: i32 = ((a0 * 4096) / g);
    var wh: i32 = ((atomicLoad(&S_[34625 + s]) / 65536) * (65536 / 65536));
    var wl: i32 = (atomicLoad(&S_[34625 + s]) - ((atomicLoad(&S_[34625 + s]) / 65536) * 65536));
    var t8: i32 = (t / 256);
    var r: i32 = 2000000000;
    if ((((wh == 0) || (t < (2000000000 / max(1, wh)))) && ((wl == 0) || (t8 < (2000000000 / max(1, wl)))))) {
      r = min(2000000000, (((t * wh) + ((t8 * wl) / (65536 / 256))) + (((t - (t8 * 256)) * (wl / 256)) / (65536 / 256))));
    }
    if ((r < 523000)) {
      nu = (root((4096 * (1024 + r))) - 2048);
    } else {
      nu = ((64 * root((1024 + r))) - 2048);
    }
  }
  for (var i: i32 = 0; i < 3; i++) {
    var h: i32 = max((-26000), min(26000, (atomicLoad(&S_[34587 + ((s * 3) + i)]) / 256)));
    atomicStore(&S_[34593 + ((s * 3) + i)], ((atomicLoad(&S_[34593 + ((s * 3) + i)]) + ((nu / 4096) * h)) + (((nu - ((nu / 4096) * 4096)) * h) / 4096)));
    var whole: i32 = 0;
    if ((atomicLoad(&S_[34593 + ((s * 3) + i)]) >= 4096)) {
      whole = (atomicLoad(&S_[34593 + ((s * 3) + i)]) / 4096);
    }
    if ((atomicLoad(&S_[34593 + ((s * 3) + i)]) <= (-4096))) {
      whole = (0 - ((0 - atomicLoad(&S_[34593 + ((s * 3) + i)])) / 4096));
    }
    atomicAdd(&S_[34584 + ((s * 3) + i)], whole);
    atomicSub(&S_[34593 + ((s * 3) + i)], (whole * 4096));
    atomicStore(&S_[34590 + ((s * 3) + i)], atomicLoad(&S_[34584 + ((s * 3) + i)]));
  }
  if ((C[2677 + s] > 0)) {
    var px: i32 = (atomicLoad(&S_[34584 + (s * 3)]) * 65536);
    var py: i32 = (atomicLoad(&S_[34584 + ((s * 3) + 1)]) * 65536);
    var pz: i32 = (atomicLoad(&S_[34584 + ((s * 3) + 2)]) * 65536);
    var most: i32 = max(max(C[2676 + s], max(px, (0 - px))), max(max(py, (0 - py)), max(pz, (0 - pz))));
    var fine: i32 = max(1, (20000 / max(1, most)));
    var cut: i32 = max(1, (most / 20000));
    var m: i32 = ((C[2676 + s] * fine) / cut);
    px = ((px * fine) / cut);
    py = ((py * fine) / cut);
    pz = ((pz * fine) / cut);
    var size: i32 = max(1, root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))));
    atomicStore(&S_[34605 + s], ((m * 1024) / size));
    var ix: i32 = (((px * 1024) * FINE) / size);
    var iy: i32 = (((py * 1024) * FINE) / size);
    var iz: i32 = (((pz * 1024) * FINE) / size);
    if ((FINE > 1)) {
      var pace: i32 = (1024 * FINE);
      var closest: i32 = 0;
      for (var d: i32 = 0; d < WAYS; d++) {
        var toward: i32 = (((px * C[2628 + (d * 3)]) + (py * C[2628 + ((d * 3) + 1)])) + (pz * C[2628 + ((d * 3) + 2)]));
        var o2: i32 = (((C[2628 + (d * 3)] * C[2628 + (d * 3)]) + (C[2628 + ((d * 3) + 1)] * C[2628 + ((d * 3) + 1)])) + (C[2628 + ((d * 3) + 2)] * C[2628 + ((d * 3) + 2)]));
        if ((toward > 0)) {
          var c: i32 = ((toward * 512) / max(1, root((o2 * 1024))));
          var reach: i32 = min((1024 * FINE), root((o2 * 1048576)));
          if ((c > closest)) {
            closest = c;
            pace = reach;
          } else {
            if ((c == closest)) {
              pace = min(pace, reach);
            }
          }
        }
      }
      var il: i32 = root((((ix * ix) + (iy * iy)) + (iz * iz)));
      if ((il > pace)) {
        ix = ((ix * pace) / il);
        iy = ((iy * pace) / il);
        iz = ((iz * pace) / il);
      }
    }
    var ax: i32 = (atomicLoad(&S_[34598 + (s * 3)]) + ix);
    var ay: i32 = (atomicLoad(&S_[34598 + ((s * 3) + 1)]) + iy);
    var az: i32 = (atomicLoad(&S_[34598 + ((s * 3) + 2)]) + iz);
    atomicStore(&S_[34598 + (s * 3)], ax);
    atomicStore(&S_[34598 + ((s * 3) + 1)], ay);
    atomicStore(&S_[34598 + ((s * 3) + 2)], az);
    most = 0;
    var ties: i32 = 0;
    for (var d: i32 = 0; d < WAYS; d++) {
      var along: i32 = (((ax * C[2628 + (d * 3)]) + (ay * C[2628 + ((d * 3) + 1)])) + (az * C[2628 + ((d * 3) + 2)]));
      var stepsq: i32 = (1024 * (((C[2628 + (d * 3)] * C[2628 + (d * 3)]) + (C[2628 + ((d * 3) + 1)] * C[2628 + ((d * 3) + 1)])) + (C[2628 + ((d * 3) + 2)] * C[2628 + ((d * 3) + 2)])));
      var fit: i32 = ((2 * along) - stepsq);
      if (((along >= stepsq) && (fit > 0))) {
        if ((fit > most)) {
          most = fit;
          atomicStore(&S_[34606 + s], (d + 1));
          ties = 1;
        } else {
          if ((fit == most)) {
            ties = (ties + 1);
            if (((rnd(65521, ((atomicLoad(&S_[34611 + s]) * WAYS) + d)) % ties) == 0)) {
              atomicStore(&S_[34606 + s], (d + 1));
            }
          }
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_room(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[31884 + n], 0);
}

@compute @workgroup_size(64) fn rule5_claim(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var best: i32 = 0;
  var top: i32 = (-1);
  for (var e: i32 = 0; e < W; e++) {
    var q: i32 = C[0 + ((n * W) + e)];
    if ((q >= 0)) {
      var o: i32 = (q / W);
      var s: i32 = atomicLoad(&S_[31236 + o]);
      if ((s >= 0)) {
        if ((atomicLoad(&S_[34606 + s]) > 0)) {
          var a: i32 = C[0 + (((o * W) + atomicLoad(&S_[34606 + s])) - 1)];
          if ((a >= 0)) {
            if (((a / W) == n)) {
              var c: i32 = rnd(65519, ((n * W) + e));
              if ((c > top)) {
                top = c;
                best = (s + 1);
              } else {
                if ((c == top)) {
                  best = max(best, (s + 1));
                }
              }
            }
          }
        }
      }
    }
  }
  atomicStore(&S_[32748 + n], best);
}

@compute @workgroup_size(64) fn rule5_ahead(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[31236 + n]);
  if ((s >= 0)) {
    if ((atomicLoad(&S_[34606 + s]) > 0)) {
      var q: i32 = C[0 + (((n * W) + atomicLoad(&S_[34606 + s])) - 1)];
      var free: i32 = 0;
      if ((q >= 0)) {
        var m: i32 = (q / W);
        if ((((atomicLoad(&S_[31236 + m]) < 0) || (atomicLoad(&S_[31236 + m]) == s)) && (atomicLoad(&S_[32748 + m]) == (s + 1)))) {
          free = 1;
        }
        if (((atomicLoad(&S_[31236 + m]) >= 0) && (atomicLoad(&S_[31236 + m]) != s))) {
          atomicMax(&S_[34608 + s], (atomicLoad(&S_[31236 + m]) + 1));
        }
        var nx: i32 = atomicLoad(&S_[32964 + n]);
        var nn: i32 = (-1);
        if ((nx >= 0)) {
          var q2: i32 = C[0 + (((nx * W) + atomicLoad(&S_[34606 + s])) - 1)];
          if ((q2 >= 0)) {
            nn = (q2 / W);
          }
        }
        if ((free == 1)) {
          atomicStore(&S_[33072 + m], nn);
        }
      }
      if ((free == 0)) {
        atomicStore(&S_[34607 + s], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_side(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  if ((((atomicLoad(&S_[34607 + s]) == 1) && (atomicLoad(&S_[34608 + s]) > 0)) && (atomicLoad(&S_[34606 + s]) > 0))) {
    var d: i32 = (atomicLoad(&S_[34606 + s]) - 1);
    var best: i32 = 0;
    var pick: i32 = 0;
    var ties: i32 = 0;
    for (var e: i32 = 0; e < WAYS; e++) {
      var sx: i32 = (C[2628 + (e * 3)] - C[2628 + (d * 3)]);
      var sy: i32 = (C[2628 + ((e * 3) + 1)] - C[2628 + ((d * 3) + 1)]);
      var sz: i32 = (C[2628 + ((e * 3) + 2)] - C[2628 + ((d * 3) + 2)]);
      if ((((sx != 0) || (sy != 0)) || (sz != 0))) {
        var near: i32 = 0;
        for (var f: i32 = 0; f < WAYS; f++) {
          if ((((C[2628 + (f * 3)] == sx) && (C[2628 + ((f * 3) + 1)] == sy)) && (C[2628 + ((f * 3) + 2)] == sz))) {
            near = 1;
          }
        }
        var ss: i32 = (((sx * sx) + (sy * sy)) + (sz * sz));
        var es: i32 = (((C[2628 + (e * 3)] * sx) + (C[2628 + ((e * 3) + 1)] * sy)) + (C[2628 + ((e * 3) + 2)] * sz));
        var tx: i32 = ((C[2628 + (e * 3)] * ss) - (es * sx));
        var ty: i32 = ((C[2628 + ((e * 3) + 1)] * ss) - (es * sy));
        var tz: i32 = ((C[2628 + ((e * 3) + 2)] * ss) - (es * sz));
        var open: i32 = 1;
        var k: i32 = atomicLoad(&S_[34611 + s]);
        for (var i: i32 = 0; i < atomicLoad(&S_[34612 + s]); i++) {
          if ((k >= 0)) {
            var a: i32 = C[0 + ((k * W) + e)];
            if ((a < 0)) {
              open = 0;
            } else {
              if (((atomicLoad(&S_[31236 + (a / W)]) >= 0) && (atomicLoad(&S_[31236 + (a / W)]) != s))) {
                open = 0;
              }
            }
            k = atomicLoad(&S_[32964 + k]);
          }
        }
        if ((((near == 1) && (open == 1)) && (((tx != 0) || (ty != 0)) || (tz != 0)))) {
          var fit: i32 = (((atomicLoad(&S_[34598 + (s * 3)]) * C[2628 + (e * 3)]) + (atomicLoad(&S_[34598 + ((s * 3) + 1)]) * C[2628 + ((e * 3) + 1)])) + (atomicLoad(&S_[34598 + ((s * 3) + 2)]) * C[2628 + ((e * 3) + 2)]));
          if (((pick == 0) || (fit > best))) {
            best = fit;
            pick = (e + 1);
            ties = 1;
          } else {
            if ((fit == best)) {
              ties = (ties + 1);
              if (((rnd(65513, ((atomicLoad(&S_[34611 + s]) * WAYS) + e)) % ties) == 0)) {
                pick = (e + 1);
              }
            }
          }
        }
      }
    }
    if ((pick > 0)) {
      atomicStore(&S_[34609 + s], (d + 1));
      atomicStore(&S_[34606 + s], pick);
      atomicStore(&S_[34607 + s], 0);
    }
  }
}

@compute @workgroup_size(64) fn rule5_claim2(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var best: i32 = 0;
  var top: i32 = (-1);
  if ((atomicLoad(&S_[32748 + n]) == 0)) {
    for (var e: i32 = 0; e < W; e++) {
      var q: i32 = C[0 + ((n * W) + e)];
      if ((q >= 0)) {
        var o: i32 = (q / W);
        var s: i32 = atomicLoad(&S_[31236 + o]);
        if ((s >= 0)) {
          if ((atomicLoad(&S_[34609 + s]) > 0)) {
            var a: i32 = C[0 + (((o * W) + atomicLoad(&S_[34606 + s])) - 1)];
            if ((a >= 0)) {
              if ((((a / W) == n) && ((atomicLoad(&S_[31236 + n]) < 0) || (atomicLoad(&S_[31236 + n]) == s)))) {
                var c: i32 = rnd(65517, ((n * W) + e));
                if ((c > top)) {
                  top = c;
                  best = (s + 1);
                } else {
                  if ((c == top)) {
                    best = max(best, (s + 1));
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  atomicStore(&S_[32856 + n], best);
}

@compute @workgroup_size(64) fn rule5_ahead2(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[31236 + n]);
  if ((s >= 0)) {
    if ((atomicLoad(&S_[34609 + s]) > 0)) {
      var q: i32 = C[0 + (((n * W) + atomicLoad(&S_[34606 + s])) - 1)];
      var free: i32 = 0;
      if ((q >= 0)) {
        var m: i32 = (q / W);
        if ((((atomicLoad(&S_[31236 + m]) < 0) || (atomicLoad(&S_[31236 + m]) == s)) && (atomicLoad(&S_[32856 + m]) == (s + 1)))) {
          free = 1;
        }
        var nx: i32 = atomicLoad(&S_[32964 + n]);
        var nn: i32 = (-1);
        if ((nx >= 0)) {
          var q2: i32 = C[0 + (((nx * W) + atomicLoad(&S_[34606 + s])) - 1)];
          if ((q2 >= 0)) {
            nn = (q2 / W);
          }
        }
        if ((free == 1)) {
          atomicStore(&S_[33072 + m], nn);
        }
      }
      if ((free == 0)) {
        atomicStore(&S_[34607 + s], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_step(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[31236 + n]);
  if ((s >= 0)) {
    if (((atomicLoad(&S_[34606 + s]) > 0) && (atomicLoad(&S_[34607 + s]) == 0))) {
      atomicStore(&S_[31236 + n], (-1));
    }
  }
}

@compute @workgroup_size(64) fn rule5_land(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = (atomicLoad(&S_[32748 + n]) - 1);
  if ((s >= 0)) {
    if (((atomicLoad(&S_[34607 + s]) == 0) && (atomicLoad(&S_[34609 + s]) == 0))) {
      atomicStore(&S_[31236 + n], s);
      atomicStore(&S_[31128 + n], 1);
      atomicStore(&S_[32964 + n], atomicLoad(&S_[33072 + n]));
      if ((atomicLoad(&S_[31344 + n]) >= 0)) {
        atomicStore(&S_[32316 + n], 1);
      }
    }
    atomicStore(&S_[32748 + n], 0);
  }
  var s2: i32 = (atomicLoad(&S_[32856 + n]) - 1);
  if ((s2 >= 0)) {
    if (((atomicLoad(&S_[34607 + s2]) == 0) && (atomicLoad(&S_[34609 + s2]) > 0))) {
      atomicStore(&S_[31236 + n], s2);
      atomicStore(&S_[31128 + n], 1);
      atomicStore(&S_[32964 + n], atomicLoad(&S_[33072 + n]));
      if ((atomicLoad(&S_[31344 + n]) >= 0)) {
        atomicStore(&S_[32316 + n], 1);
      }
    }
    atomicStore(&S_[32856 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule5_lose(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[32316 + n]) == 1)) {
    var k: i32 = atomicLoad(&S_[31344 + n]);
    var on: i32 = select(0, 1, (k >= 0));
    for (var i: i32 = 0; i < 64; i++) {
      if ((on == 1)) {
        atomicAdd(&S_[32424 + k], atomicLoad(&S_[31452 + n]));
        if (((atomicLoad(&S_[32316 + k]) == 1) || (atomicLoad(&S_[31344 + k]) < 0))) {
          on = 0;
        } else {
          k = atomicLoad(&S_[31344 + k]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_return(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicSub(&S_[31452 + n], atomicLoad(&S_[32424 + n]));
  atomicStore(&S_[32424 + n], 0);
  if ((atomicLoad(&S_[32316 + n]) == 1)) {
    atomicStore(&S_[31344 + n], (-1));
    atomicStore(&S_[32316 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule5_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[32100 + n], 0);
  atomicStore(&S_[32208 + n], 0);
}

@compute @workgroup_size(64) fn rule5_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[31344 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[32208 + k], (atomicLoad(&S_[31992 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule5_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[31344 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[32208 + k]) == (atomicLoad(&S_[31992 + n]) + 1))) {
      atomicMax(&S_[32100 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule5_moved(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  if ((atomicLoad(&S_[34607 + s]) == 1)) {
    atomicStore(&S_[34605 + s], 1024);
    var reach: i32 = 1;
    for (var d: i32 = 0; d < WAYS; d++) {
      for (var i: i32 = 0; i < 3; i++) {
        reach = max(reach, max(C[2628 + ((d * 3) + i)], (0 - C[2628 + ((d * 3) + i)])));
      }
    }
    for (var i: i32 = 0; i < 3; i++) {
      atomicStore(&S_[34598 + ((s * 3) + i)], max((0 - (1024 * reach)), min((1024 * reach), atomicLoad(&S_[34598 + ((s * 3) + i)]))));
    }
  }
  if (((atomicLoad(&S_[34606 + s]) > 0) && (atomicLoad(&S_[34607 + s]) == 0))) {
    atomicStore(&S_[34604 + s], atomicLoad(&S_[34606 + s]));
    var h: i32 = C[0 + (((atomicLoad(&S_[34611 + s]) * W) + atomicLoad(&S_[34606 + s])) - 1)];
    if ((h >= 0)) {
      atomicStore(&S_[34611 + s], (h / W));
    }
    for (var i: i32 = 0; i < 3; i++) {
      atomicSub(&S_[34598 + ((s * 3) + i)], (1024 * C[2628 + (((atomicLoad(&S_[34606 + s]) - 1) * 3) + i)]));
    }
    if ((atomicLoad(&S_[34609 + s]) > 0)) {
      var d: i32 = (atomicLoad(&S_[34609 + s]) - 1);
      var e: i32 = (atomicLoad(&S_[34606 + s]) - 1);
      var b: i32 = (atomicLoad(&S_[34608 + s]) - 1);
      var sx: i32 = (C[2628 + (e * 3)] - C[2628 + (d * 3)]);
      var sy: i32 = (C[2628 + ((e * 3) + 1)] - C[2628 + ((d * 3) + 1)]);
      var sz: i32 = (C[2628 + ((e * 3) + 2)] - C[2628 + ((d * 3) + 2)]);
      var ss: i32 = (((sx * sx) + (sy * sy)) + (sz * sz));
      var es: i32 = (((C[2628 + (e * 3)] * sx) + (C[2628 + ((e * 3) + 1)] * sy)) + (C[2628 + ((e * 3) + 2)] * sz));
      var tx: i32 = ((C[2628 + (e * 3)] * ss) - (es * sx));
      var ty: i32 = ((C[2628 + ((e * 3) + 1)] * ss) - (es * sy));
      var tz: i32 = ((C[2628 + ((e * 3) + 2)] * ss) - (es * sz));
      var tt: i32 = (((tx * tx) + (ty * ty)) + (tz * tz));
      var sl: i32 = max(1, root((ss * 1048576)));
      var tl: i32 = max(1, root((tt * 1048576)));
      var fb: i32 = 1024;
      if ((C[2677 + b] > 0)) {
        var tot: i32 = (C[2676 + s] + C[2676 + b]);
        var k: i32 = (1 + (tot / 2000000));
        fb = select(512, (((C[2676 + b] / k) * 1024) / max(1, (tot / k))), (tot > 0));
      }
      var rx: i32 = (((atomicLoad(&S_[34584 + (s * 3)]) * fb) / 1024) - ((atomicLoad(&S_[34584 + (b * 3)]) * (1024 - fb)) / 1024));
      var ry: i32 = (((atomicLoad(&S_[34584 + ((s * 3) + 1)]) * fb) / 1024) - ((atomicLoad(&S_[34584 + ((b * 3) + 1)]) * (1024 - fb)) / 1024));
      var rz: i32 = (((atomicLoad(&S_[34584 + ((s * 3) + 2)]) * fb) / 1024) - ((atomicLoad(&S_[34584 + ((b * 3) + 2)]) * (1024 - fb)) / 1024));
      var ra: i32 = (((((rx * sx) + (ry * sy)) + (rz * sz)) * 1024) / sl);
      var rc: i32 = (((((rx * tx) + (ry * ty)) + (rz * tz)) * 1024) / tl);
      var rr: i32 = (2 * root((((ra * ra) / 4) + ((rc * rc) / 4))));
      var sg: i32 = select(1, (-1), (rc < 0));
      var dx: i32 = (((((0 - ra) * sx) * 1024) / sl) + (((((sg * rr) - rc) * tx) * 1024) / tl));
      var dy: i32 = (((((0 - ra) * sy) * 1024) / sl) + (((((sg * rr) - rc) * ty) * 1024) / tl));
      var dz: i32 = (((((0 - ra) * sz) * 1024) / sl) + (((((sg * rr) - rc) * tz) * 1024) / tl));
      atomicAdd(&S_[34601 + (s * 3)], dx);
      atomicAdd(&S_[34601 + ((s * 3) + 1)], dy);
      atomicAdd(&S_[34601 + ((s * 3) + 2)], dz);
      if ((C[2677 + b] > 0)) {
        atomicSub(&S_[34601 + (b * 3)], dx);
        atomicSub(&S_[34601 + ((b * 3) + 1)], dy);
        atomicSub(&S_[34601 + ((b * 3) + 2)], dz);
      }
      var av: i32 = (((atomicLoad(&S_[34598 + (s * 3)]) * sx) + (atomicLoad(&S_[34598 + ((s * 3) + 1)]) * sy)) + (atomicLoad(&S_[34598 + ((s * 3) + 2)]) * sz));
      atomicSub(&S_[34598 + (s * 3)], ((av * sx) / ss));
      atomicSub(&S_[34598 + ((s * 3) + 1)], ((av * sy) / ss));
      atomicSub(&S_[34598 + ((s * 3) + 2)], ((av * sz) / ss));
    }
  }
}

@compute @workgroup_size(64) fn rule5_turned(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  for (var i: i32 = 0; i < 3; i++) {
    atomicAdd(&S_[34584 + ((s * 3) + i)], atomicLoad(&S_[34601 + ((s * 3) + i)]));
    atomicAdd(&S_[34590 + ((s * 3) + i)], atomicLoad(&S_[34601 + ((s * 3) + i)]));
    atomicStore(&S_[34601 + ((s * 3) + i)], 0);
  }
}
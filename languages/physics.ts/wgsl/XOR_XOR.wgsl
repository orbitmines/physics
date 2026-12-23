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
//
// One thread each of what a kernel is over, in this order every tick: begin rule0 rule0_there rule0_done rule0_coin rule0_pick rule0_take rule0_fold rule0_clear rule0_offered rule0_held rule0_newest rule0_last rule1 rule1_there rule2 rule3 rule3_there rule3_done rule3_lose rule3_return rule3_held rule3_newest rule3_last rule4 rule4_done rule5 rule5_room rule5_claim rule5_ahead rule5_step rule5_land rule5_lose rule5_return rule5_held rule5_newest rule5_last rule5_moved
// S_ holds 27899 numbers and C 2702: active S+0, polarity S+1296, charge S+2592, bounced S+3888, folds S+5184, came S+6480, struck S+7776, arriving S+9072, took S+10368, gave S+11664, offer S+12960, arriving_polarity S+14256, put_polarity S+15552, wrote_polarity S+16848, arriving_charge S+18144, put_charge S+19440, wrote_charge S+20736, arriving_bounced S+22032, put_bounced S+23328, wrote_bounced S+24624, there S+25920, source S+26028, into S+26136, density S+26244, met S+26352, made S+26460, made_at S+26568, grew_n S+26676, folded_at S+26784, last S+26892, newest S+27000, returning S+27108, lose S+27216, best S+27324, pick S+27432, landing S+27540, body_next S+27648, body_next_new S+27756, momentum S+27864, hold_p S+27867, was_p S+27870, owed_p S+27873, room_s S+27876, advance S+27878, moved S+27881, going S+27882, blocked S+27883, on S+27884, body_head S+27885, body_size S+27886, gate S+27887, across C+0, opposite C+1296, unit C+2592, offset C+2628, bright C+2664, mass C+2676, moves C+2677, choose_polarity C+2678, choose_charge C+2690
const P: i32 = 108; const W: i32 = 12; const S: i32 = 1; const WAYS: i32 = 12;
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
  atomicStore(&S_[27881 + s], 0);
  atomicStore(&S_[27884 + s], 1);
}

@compute @workgroup_size(64) fn rule0(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  var o: i32 = C[0 + r];
  if ((o > r)) {
    if (((atomicLoad(&S_[25920 + (r / W)]) == 1) && (atomicLoad(&S_[25920 + (o / W)]) == 1))) {
      var flip: i32 = (rnd(31, r) % 2);
      var a: i32 = select(o, r, (flip == 0));
      var b: i32 = select(r, o, (flip == 0));
      if (((atomicLoad(&S_[0 + a]) > 0) && (atomicLoad(&S_[0 + b]) > 0))) {
        if ((atomicLoad(&S_[1296 + a]) == atomicLoad(&S_[1296 + b]))) {
          atomicAdd(&S_[23328 + a], 1);
          atomicAdd(&S_[24624 + a], 1);
          atomicAdd(&S_[23328 + b], 1);
          atomicAdd(&S_[24624 + b], 1);
          var v0: i32 = C[0 + a];
          if ((v0 >= 0)) {
            var v1: i32 = (v0 / W);
            if ((atomicLoad(&S_[25920 + v1]) != 1)) {
              atomicStore(&S_[25920 + v1], 2);
            } else {
              atomicAdd(&S_[26676 + v1], 1);
              var v2: i32 = v1;
              for (var i: i32 = 0; i < 64; i++) {
                if ((v2 >= 0)) {
                  atomicAdd(&S_[26244 + v2], 1);
                  v2 = atomicLoad(&S_[26136 + v2]);
                }
              }
            }
          }
        } else {
          atomicAdd(&S_[10368 + a], 1);
          atomicAdd(&S_[10368 + b], 1);
          var v3: i32 = (a / W);
          var v4: i32 = (b / W);
          atomicAdd(&S_[5184 + a], 1);
          atomicStore(&S_[7776 + a], (U.tick + 1));
          atomicAdd(&S_[26352 + v3], 1);
          atomicAdd(&S_[26352 + v4], 1);
          if (((atomicLoad(&S_[26136 + v3]) < 0) && (atomicLoad(&S_[26136 + v4]) < 0))) {
            atomicStore(&S_[12960 + a], (1 + rnd(30, r)));
          }
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule0_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[25920 + n]) == 2)) {
    atomicStore(&S_[25920 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule0_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if (((atomicLoad(&S_[10368 + r]) > 0) || (atomicLoad(&S_[11664 + r]) > 0))) {
    atomicStore(&S_[0 + r], select(1, 0, (atomicLoad(&S_[10368 + r]) > 0)));
    atomicStore(&S_[10368 + r], 0);
    atomicStore(&S_[11664 + r], 0);
  }
  if ((atomicLoad(&S_[16848 + r]) > 0)) {
    atomicStore(&S_[1296 + r], max((-1), min(1, atomicLoad(&S_[15552 + r]))));
    atomicStore(&S_[15552 + r], 0);
    atomicStore(&S_[16848 + r], 0);
  }
  if ((atomicLoad(&S_[20736 + r]) > 0)) {
    atomicStore(&S_[2592 + r], max((-1), min(1, atomicLoad(&S_[19440 + r]))));
    atomicStore(&S_[19440 + r], 0);
    atomicStore(&S_[20736 + r], 0);
  }
  if ((atomicLoad(&S_[24624 + r]) > 0)) {
    atomicStore(&S_[3888 + r], max(0, min(1, atomicLoad(&S_[23328 + r]))));
    atomicStore(&S_[23328 + r], 0);
    atomicStore(&S_[24624 + r], 0);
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
  if ((atomicLoad(&S_[12960 + r]) > 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((u != v)) {
      atomicMax(&S_[27324 + u], atomicLoad(&S_[12960 + r]));
      atomicMax(&S_[27324 + v], atomicLoad(&S_[12960 + r]));
    }
  }
}

@compute @workgroup_size(64) fn rule0_pick(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[12960 + r]) > 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((atomicLoad(&S_[27324 + u]) == atomicLoad(&S_[12960 + r]))) {
      atomicMax(&S_[27432 + u], (r + 1));
    }
    if ((atomicLoad(&S_[27324 + v]) == atomicLoad(&S_[12960 + r]))) {
      atomicMax(&S_[27432 + v], (r + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule0_take(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var r: i32 = (atomicLoad(&S_[27432 + n]) - 1);
  if ((r >= 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((((n == u) && (atomicLoad(&S_[27432 + v]) == (r + 1))) && (u != v))) {
      var body: i32 = atomicLoad(&S_[26028 + v]);
      var free: i32 = 1;
      if ((body >= 0)) {
        free = 0;
        if ((atomicLoad(&S_[26028 + u]) != body)) {
          var dd: i32 = (r - ((r / W) * W));
          atomicSub(&S_[27864 + (body * 3)], C[2628 + (dd * 3)]);
          atomicSub(&S_[27864 + ((body * 3) + 1)], C[2628 + ((dd * 3) + 1)]);
          atomicSub(&S_[27864 + ((body * 3) + 2)], C[2628 + ((dd * 3) + 2)]);
        }
      }
      if ((free == 1)) {
        atomicStore(&S_[27540 + n], (v + 1));
      }
    }
  }
}

@compute @workgroup_size(64) fn rule0_fold(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var v: i32 = (atomicLoad(&S_[27540 + n]) - 1);
  if ((v >= 0)) {
    atomicStore(&S_[26136 + v], n);
    atomicStore(&S_[26784 + v], U.tick);
    atomicAdd(&S_[26244 + n], atomicLoad(&S_[26244 + v]));
    if ((atomicLoad(&S_[26028 + v]) >= 0)) {
      atomicStore(&S_[26028 + n], atomicLoad(&S_[26028 + v]));
      atomicStore(&S_[26028 + v], (-1));
    }
  }
}

@compute @workgroup_size(64) fn rule0_clear(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[27324 + n], 0);
  atomicStore(&S_[27432 + n], 0);
  atomicStore(&S_[27540 + n], 0);
}

@compute @workgroup_size(64) fn rule0_offered(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[12960 + r], 0);
}

@compute @workgroup_size(64) fn rule0_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[26892 + n], 0);
  atomicStore(&S_[27000 + n], 0);
}

@compute @workgroup_size(64) fn rule0_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[26136 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[27000 + k], (atomicLoad(&S_[26784 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule0_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[26136 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[27000 + k]) == (atomicLoad(&S_[26784 + n]) + 1))) {
      atomicMax(&S_[26892 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule1(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[25920 + (r / W)]) == 1)) {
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
          for (var e2: i32 = 0; e2 < W; e2++) {
            var ex: i32 = C[2592 + (e2 * 3)];
            var ey: i32 = C[2592 + ((e2 * 3) + 1)];
            var ez: i32 = C[2592 + ((e2 * 3) + 2)];
            var over: i32 = (((ex * cx) + (ey * cy)) + (ez * cz));
            var along: i32 = (((ex * ux) + (ey * uy)) + (ez * uz));
            if (((((e2 != v6) && (over > 0)) && (C[0 + ((v5 * W) + e2)] >= 0)) && ((along > v11) || ((along == v11) && (over > v12))))) {
              v11 = along;
              v12 = over;
              v4 = ((v5 * W) + e2);
            }
          }
        }
      }
      var v15: i32 = C[0 + v4];
      var v16: i32 = select((-1), C[1296 + max(v15, 0)], (v15 >= 0));
      var v17: i32 = select(v16, v3, (v0 == 1));
      if ((v17 >= 0)) {
        atomicAdd(&S_[9072 + v17], atomicLoad(&S_[0 + r]));
        atomicStore(&S_[6480 + v17], (r + 1));
        atomicAdd(&S_[14256 + v17], atomicLoad(&S_[1296 + r]));
        atomicAdd(&S_[18144 + v17], atomicLoad(&S_[2592 + r]));
        var v18: i32 = (v17 / W);
        if ((atomicLoad(&S_[25920 + v18]) != 1)) {
          atomicStore(&S_[25920 + v18], 2);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule1_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[25920 + n]) == 2)) {
    atomicStore(&S_[25920 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule2(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[25920 + (r / W)]) == 1)) {
    if ((1 == 1)) {
      atomicStore(&S_[0 + r], min(atomicLoad(&S_[9072 + r]), 1));
      atomicStore(&S_[1296 + r], select(0, max((-1), min(1, atomicLoad(&S_[14256 + r]))), (atomicLoad(&S_[0 + r]) > 0)));
      atomicStore(&S_[14256 + r], 0);
      if ((atomicLoad(&S_[1296 + r]) == 0)) {
        atomicStore(&S_[0 + r], 0);
      }
      atomicStore(&S_[2592 + r], select(0, max((-1), min(1, atomicLoad(&S_[18144 + r]))), (atomicLoad(&S_[0 + r]) > 0)));
      atomicStore(&S_[18144 + r], 0);
      atomicStore(&S_[3888 + r], 0);
      atomicStore(&S_[9072 + r], 0);
    }
  }
}

@compute @workgroup_size(64) fn rule3(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[25920 + n]) == 1)) {
    var v0: i32 = 0;
    for (var v1: i32 = 0; v1 < W; v1++) {
      var v2: i32 = ((n * W) + v1);
      v0 = (v0 + atomicLoad(&S_[0 + v2]));
    }
    if (((atomicLoad(&S_[26028 + n]) < 0) && (v0 == 0))) {
      var v3: i32 = (-1);
      var v4: i32 = (1 + 1);
      var v5: i32 = (rnd(64, n) % max(1, v4));
      var v6: i32 = v3;
      if ((v5 < 1)) {
        v6 = 1;
      }
      var v7: i32 = v6;
      for (var v8: i32 = 0; v8 < W; v8++) {
        var v9: i32 = ((n * W) + v8);
        atomicStore(&S_[5184 + v9], 0);
      }
      var v10: i32 = select(n, (atomicLoad(&S_[26892 + n]) - 1), (atomicLoad(&S_[26136 + n]) < 0));
      if ((v10 >= 0)) {
        atomicStore(&S_[27108 + v10], 1);
      } else {
        var v11: i32 = (-1);
        for (var v12: i32 = 0; v12 < W; v12++) {
          var v13: i32 = ((n * W) + v12);
          var v14: i32 = C[0 + v13];
          if (((v11 < 0) && (v14 >= 0))) {
            var v15: i32 = (v14 / W);
            if ((atomicLoad(&S_[25920 + v15]) != 1)) {
              v11 = v15;
            }
          }
        }
        if ((v11 >= 0)) {
          atomicStore(&S_[25920 + v11], 2);
        } else {
          atomicAdd(&S_[26244 + n], 1);
        }
      }
      atomicAdd(&S_[26460 + n], 1);
      atomicStore(&S_[26568 + n], (U.tick + 1));
      for (var v16: i32 = 0; v16 < W; v16++) {
        var v17: i32 = ((n * W) + v16);
        atomicAdd(&S_[11664 + v17], 1);
      }
      for (var v18: i32 = 0; v18 < W; v18++) {
        var v19: i32 = ((n * W) + v18);
        atomicAdd(&S_[15552 + v19], v7);
        atomicAdd(&S_[16848 + v19], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[25920 + n]) == 2)) {
    atomicStore(&S_[25920 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule3_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if (((atomicLoad(&S_[10368 + r]) > 0) || (atomicLoad(&S_[11664 + r]) > 0))) {
    atomicStore(&S_[0 + r], select(1, 0, (atomicLoad(&S_[10368 + r]) > 0)));
    atomicStore(&S_[10368 + r], 0);
    atomicStore(&S_[11664 + r], 0);
  }
  if ((atomicLoad(&S_[16848 + r]) > 0)) {
    atomicStore(&S_[1296 + r], max((-1), min(1, atomicLoad(&S_[15552 + r]))));
    atomicStore(&S_[15552 + r], 0);
    atomicStore(&S_[16848 + r], 0);
  }
  if ((atomicLoad(&S_[20736 + r]) > 0)) {
    atomicStore(&S_[2592 + r], max((-1), min(1, atomicLoad(&S_[19440 + r]))));
    atomicStore(&S_[19440 + r], 0);
    atomicStore(&S_[20736 + r], 0);
  }
  if ((atomicLoad(&S_[24624 + r]) > 0)) {
    atomicStore(&S_[3888 + r], max(0, min(1, atomicLoad(&S_[23328 + r]))));
    atomicStore(&S_[23328 + r], 0);
    atomicStore(&S_[24624 + r], 0);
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

@compute @workgroup_size(64) fn rule3_lose(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[27108 + n]) == 1)) {
    var k: i32 = atomicLoad(&S_[26136 + n]);
    var on: i32 = select(0, 1, (k >= 0));
    for (var i: i32 = 0; i < 64; i++) {
      if ((on == 1)) {
        atomicAdd(&S_[27216 + k], atomicLoad(&S_[26244 + n]));
        if (((atomicLoad(&S_[27108 + k]) == 1) || (atomicLoad(&S_[26136 + k]) < 0))) {
          on = 0;
        } else {
          k = atomicLoad(&S_[26136 + k]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3_return(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicSub(&S_[26244 + n], atomicLoad(&S_[27216 + n]));
  atomicStore(&S_[27216 + n], 0);
  if ((atomicLoad(&S_[27108 + n]) == 1)) {
    atomicStore(&S_[26136 + n], (-1));
    atomicStore(&S_[27108 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule3_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[26892 + n], 0);
  atomicStore(&S_[27000 + n], 0);
}

@compute @workgroup_size(64) fn rule3_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[26136 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[27000 + k], (atomicLoad(&S_[26784 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule3_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[26136 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[27000 + k]) == (atomicLoad(&S_[26784 + n]) + 1))) {
      atomicMax(&S_[26892 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule4(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[25920 + (r / W)]) == 1)) {
    var v0: i32 = (r / W);
    var v1: i32 = atomicLoad(&S_[26028 + v0]);
    var v2: i32 = 0;
    if ((v1 >= 0)) {
      if (((((atomicLoad(&S_[27884 + v1]) > 0) && (atomicLoad(&S_[27881 + v1]) == 0)) && (atomicLoad(&S_[27887 + (((v1 * W) + r) - (v0 * W))]) > 0)) && (rnd(80, r) < C[2664 + (((v1 * W) + r) - (v0 * W))]))) {
        v2 = 1;
      }
    }
    if ((v2 == 1)) {
      var v3: i32 = C[0 + r];
      var v4: i32 = select((-1), C[1296 + max(v3, 0)], (v3 >= 0));
      if ((v4 >= 0)) {
        atomicAdd(&S_[11664 + v4], 1);
      }
      var v5: i32 = C[0 + r];
      var v6: i32 = select((-1), C[1296 + max(v5, 0)], (v5 >= 0));
      var v7: i32 = (r / W);
      var v8: i32 = atomicLoad(&S_[26028 + v7]);
      var v9: i32 = select(0, C[2678 + ((max(v8, 0) * W) + (r - ((r / W) * W)))], (v8 >= 0));
      if ((v6 >= 0)) {
        atomicAdd(&S_[15552 + v6], v9);
        atomicAdd(&S_[16848 + v6], 1);
      }
      var v10: i32 = C[0 + r];
      var v11: i32 = select((-1), C[1296 + max(v10, 0)], (v10 >= 0));
      var v12: i32 = (r / W);
      var v13: i32 = atomicLoad(&S_[26028 + v12]);
      var v14: i32 = select(0, C[2690 + ((max(v13, 0) * W) + (r - ((r / W) * W)))], (v13 >= 0));
      if ((v11 >= 0)) {
        atomicAdd(&S_[19440 + v11], v14);
        atomicAdd(&S_[20736 + v11], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule4_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if (((atomicLoad(&S_[10368 + r]) > 0) || (atomicLoad(&S_[11664 + r]) > 0))) {
    atomicStore(&S_[0 + r], select(1, 0, (atomicLoad(&S_[10368 + r]) > 0)));
    atomicStore(&S_[10368 + r], 0);
    atomicStore(&S_[11664 + r], 0);
  }
  if ((atomicLoad(&S_[16848 + r]) > 0)) {
    atomicStore(&S_[1296 + r], max((-1), min(1, atomicLoad(&S_[15552 + r]))));
    atomicStore(&S_[15552 + r], 0);
    atomicStore(&S_[16848 + r], 0);
  }
  if ((atomicLoad(&S_[20736 + r]) > 0)) {
    atomicStore(&S_[2592 + r], max((-1), min(1, atomicLoad(&S_[19440 + r]))));
    atomicStore(&S_[19440 + r], 0);
    atomicStore(&S_[20736 + r], 0);
  }
  if ((atomicLoad(&S_[24624 + r]) > 0)) {
    atomicStore(&S_[3888 + r], max(0, min(1, atomicLoad(&S_[23328 + r]))));
    atomicStore(&S_[23328 + r], 0);
    atomicStore(&S_[24624 + r], 0);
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
  atomicStore(&S_[27882 + s], 0);
  atomicStore(&S_[27883 + s], 0);
  var k: i32 = atomicLoad(&S_[27885 + s]);
  var seen: i32 = 0;
  var fired: i32 = 0;
  var grew: i32 = 0;
  for (var i: i32 = 0; i < atomicLoad(&S_[27886 + s]); i++) {
    if ((k >= 0)) {
      for (var d: i32 = 0; d < W; d++) {
        var o: i32 = C[0 + ((k * W) + d)];
        if ((o >= 0)) {
          var q: i32 = (o / W);
          if ((atomicLoad(&S_[26028 + q]) != s)) {
            seen = (seen + 1);
            if ((atomicLoad(&S_[26568 + q]) == (U.tick + 1))) {
              fired = (fired + 1);
            }
            grew = (grew + atomicLoad(&S_[26676 + q]));
          }
        }
      }
      k = atomicLoad(&S_[27648 + k]);
    }
  }
  atomicStore(&S_[27876 + (s * 2)], ((atomicLoad(&S_[27876 + (s * 2)]) - (atomicLoad(&S_[27876 + (s * 2)]) / 256)) + ((fired * 4096) / max(1, seen))));
  atomicStore(&S_[27876 + ((s * 2) + 1)], ((atomicLoad(&S_[27876 + ((s * 2) + 1)]) - (atomicLoad(&S_[27876 + ((s * 2) + 1)]) / 256)) + ((grew * 4096) / max(1, seen))));
  var a0: i32 = (((atomicLoad(&S_[27876 + (s * 2)]) / 256) * (atomicLoad(&S_[27876 + ((s * 2) + 1)]) / 256)) / (4096 * 3));
  for (var i: i32 = 0; i < 3; i++) {
    var kick: i32 = (atomicLoad(&S_[27864 + ((s * 3) + i)]) - atomicLoad(&S_[27870 + ((s * 3) + i)]));
    atomicStore(&S_[27867 + ((s * 3) + i)], ((atomicLoad(&S_[27867 + ((s * 3) + i)]) - (atomicLoad(&S_[27867 + ((s * 3) + i)]) / 256)) + (max((-64), min(64, kick)) * 4096)));
  }
  var hx: i32 = max((-26000), min(26000, (atomicLoad(&S_[27867 + (s * 3)]) / 256)));
  var hy: i32 = max((-26000), min(26000, (atomicLoad(&S_[27867 + ((s * 3) + 1)]) / 256)));
  var hz: i32 = max((-26000), min(26000, (atomicLoad(&S_[27867 + ((s * 3) + 2)]) / 256)));
  var g: i32 = root((((hx * hx) + (hy * hy)) + (hz * hz)));
  var nu: i32 = 0;
  if ((g > 0)) {
    var r: i32 = min(500000, (((a0 * 4096) / g) * max(1, C[2676 + s])));
    nu = (root((4096 * (1024 + r))) - 2048);
  }
  for (var i: i32 = 0; i < 3; i++) {
    var h: i32 = max((-26000), min(26000, (atomicLoad(&S_[27867 + ((s * 3) + i)]) / 256)));
    atomicAdd(&S_[27873 + ((s * 3) + i)], ((nu * h) / 4096));
    var whole: i32 = 0;
    if ((atomicLoad(&S_[27873 + ((s * 3) + i)]) >= 4096)) {
      whole = (atomicLoad(&S_[27873 + ((s * 3) + i)]) / 4096);
    }
    if ((atomicLoad(&S_[27873 + ((s * 3) + i)]) <= (-4096))) {
      whole = (0 - ((0 - atomicLoad(&S_[27873 + ((s * 3) + i)])) / 4096));
    }
    atomicAdd(&S_[27864 + ((s * 3) + i)], whole);
    atomicSub(&S_[27873 + ((s * 3) + i)], (whole * 4096));
    atomicStore(&S_[27870 + ((s * 3) + i)], atomicLoad(&S_[27864 + ((s * 3) + i)]));
  }
  if ((C[2677 + s] > 0)) {
    var px: i32 = atomicLoad(&S_[27864 + (s * 3)]);
    var py: i32 = atomicLoad(&S_[27864 + ((s * 3) + 1)]);
    var pz: i32 = atomicLoad(&S_[27864 + ((s * 3) + 2)]);
    var most: i32 = max(max(C[2676 + s], max(px, (0 - px))), max(max(py, (0 - py)), max(pz, (0 - pz))));
    var fine: i32 = max(1, (20000 / max(1, most)));
    var m: i32 = (C[2676 + s] * fine);
    px = (px * fine);
    py = (py * fine);
    pz = (pz * fine);
    var size: i32 = max(1, root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))));
    atomicAdd(&S_[27878 + (s * 3)], ((px * 1024) / size));
    atomicAdd(&S_[27878 + ((s * 3) + 1)], ((py * 1024) / size));
    atomicAdd(&S_[27878 + ((s * 3) + 2)], ((pz * 1024) / size));
    most = 0;
    for (var d: i32 = 0; d < WAYS; d++) {
      var along: i32 = (((atomicLoad(&S_[27878 + (s * 3)]) * C[2628 + (d * 3)]) + (atomicLoad(&S_[27878 + ((s * 3) + 1)]) * C[2628 + ((d * 3) + 1)])) + (atomicLoad(&S_[27878 + ((s * 3) + 2)]) * C[2628 + ((d * 3) + 2)]));
      if (((along > most) && (along >= (1024 * (((C[2628 + (d * 3)] * C[2628 + (d * 3)]) + (C[2628 + ((d * 3) + 1)] * C[2628 + ((d * 3) + 1)])) + (C[2628 + ((d * 3) + 2)] * C[2628 + ((d * 3) + 2)])))))) {
        most = along;
        atomicStore(&S_[27882 + s], (d + 1));
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_room(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[26676 + n], 0);
}

@compute @workgroup_size(64) fn rule5_claim(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var best: i32 = 0;
  for (var e: i32 = 0; e < W; e++) {
    var q: i32 = C[0 + ((n * W) + e)];
    if ((q >= 0)) {
      var o: i32 = (q / W);
      var s: i32 = atomicLoad(&S_[26028 + o]);
      if ((s >= 0)) {
        if ((atomicLoad(&S_[27882 + s]) > 0)) {
          var a: i32 = C[0 + (((o * W) + atomicLoad(&S_[27882 + s])) - 1)];
          if ((a >= 0)) {
            if (((a / W) == n)) {
              best = max(best, (s + 1));
            }
          }
        }
      }
    }
  }
  atomicStore(&S_[27540 + n], best);
}

@compute @workgroup_size(64) fn rule5_ahead(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[26028 + n]);
  if ((s >= 0)) {
    if ((atomicLoad(&S_[27882 + s]) > 0)) {
      var q: i32 = C[0 + (((n * W) + atomicLoad(&S_[27882 + s])) - 1)];
      var free: i32 = 0;
      if ((q >= 0)) {
        var m: i32 = (q / W);
        if ((((atomicLoad(&S_[26028 + m]) < 0) || (atomicLoad(&S_[26028 + m]) == s)) && (atomicLoad(&S_[27540 + m]) == (s + 1)))) {
          free = 1;
        }
        var nx: i32 = atomicLoad(&S_[27648 + n]);
        var nn: i32 = (-1);
        if ((nx >= 0)) {
          var q2: i32 = C[0 + (((nx * W) + atomicLoad(&S_[27882 + s])) - 1)];
          if ((q2 >= 0)) {
            nn = (q2 / W);
          }
        }
        if ((free == 1)) {
          atomicStore(&S_[27756 + m], nn);
        }
      }
      if ((free == 0)) {
        atomicStore(&S_[27883 + s], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_step(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[26028 + n]);
  if ((s >= 0)) {
    if (((atomicLoad(&S_[27882 + s]) > 0) && (atomicLoad(&S_[27883 + s]) == 0))) {
      atomicStore(&S_[26028 + n], (-1));
    }
  }
}

@compute @workgroup_size(64) fn rule5_land(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = (atomicLoad(&S_[27540 + n]) - 1);
  if ((s >= 0)) {
    if ((atomicLoad(&S_[27883 + s]) == 0)) {
      atomicStore(&S_[26028 + n], s);
      atomicStore(&S_[25920 + n], 1);
      atomicStore(&S_[27648 + n], atomicLoad(&S_[27756 + n]));
      if ((atomicLoad(&S_[26136 + n]) >= 0)) {
        atomicStore(&S_[27108 + n], 1);
      }
    }
    atomicStore(&S_[27540 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule5_lose(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[27108 + n]) == 1)) {
    var k: i32 = atomicLoad(&S_[26136 + n]);
    var on: i32 = select(0, 1, (k >= 0));
    for (var i: i32 = 0; i < 64; i++) {
      if ((on == 1)) {
        atomicAdd(&S_[27216 + k], atomicLoad(&S_[26244 + n]));
        if (((atomicLoad(&S_[27108 + k]) == 1) || (atomicLoad(&S_[26136 + k]) < 0))) {
          on = 0;
        } else {
          k = atomicLoad(&S_[26136 + k]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_return(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicSub(&S_[26244 + n], atomicLoad(&S_[27216 + n]));
  atomicStore(&S_[27216 + n], 0);
  if ((atomicLoad(&S_[27108 + n]) == 1)) {
    atomicStore(&S_[26136 + n], (-1));
    atomicStore(&S_[27108 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule5_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[26892 + n], 0);
  atomicStore(&S_[27000 + n], 0);
}

@compute @workgroup_size(64) fn rule5_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[26136 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[27000 + k], (atomicLoad(&S_[26784 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule5_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[26136 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[27000 + k]) == (atomicLoad(&S_[26784 + n]) + 1))) {
      atomicMax(&S_[26892 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule5_moved(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  if (((atomicLoad(&S_[27882 + s]) > 0) && (atomicLoad(&S_[27883 + s]) == 0))) {
    atomicStore(&S_[27881 + s], atomicLoad(&S_[27882 + s]));
    var h: i32 = C[0 + (((atomicLoad(&S_[27885 + s]) * W) + atomicLoad(&S_[27882 + s])) - 1)];
    if ((h >= 0)) {
      atomicStore(&S_[27885 + s], (h / W));
    }
    for (var i: i32 = 0; i < 3; i++) {
      atomicSub(&S_[27878 + ((s * 3) + i)], (1024 * C[2628 + (((atomicLoad(&S_[27882 + s]) - 1) * 3) + i)]));
    }
  }
}
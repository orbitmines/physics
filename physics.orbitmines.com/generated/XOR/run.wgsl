// XOR, 20 ticks
// Boundary += {
//   polarity: -1 | 1
//   bounced: boolean
// }
//
// G_XOR: Theory = class {
//   name = "G^XOR"
//   carried = ["polarity"]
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
//   rule /c "Movement" | σ (x: Ray{active}) => x.hand(x.bounced == 1 ? x.behind.steps : x.steps)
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
//   }
//
//   rule /S.v "Transport" (x: Source{moves}) => x.move
// }
//
//
// One thread each of what a kernel is over, in this order every tick: begin rule0 rule0_there rule0_done rule0_coin rule0_pick rule0_take rule0_fold rule0_clear rule0_offered rule0_held rule0_newest rule0_last rule1 rule1_there rule2 rule3 rule3_there rule3_done rule3_lose rule3_return rule3_held rule3_newest rule3_last rule4 rule4_done rule5 rule5_room rule5_claim rule5_ahead rule5_step rule5_land rule5_lose rule5_return rule5_held rule5_newest rule5_last rule5_moved
// S_ holds 22715 numbers and C 2690: active S+0, polarity S+1296, bounced S+2592, folds S+3888, came S+5184, struck S+6480, arriving S+7776, took S+9072, gave S+10368, offer S+11664, arriving_polarity S+12960, put_polarity S+14256, wrote_polarity S+15552, arriving_bounced S+16848, put_bounced S+18144, wrote_bounced S+19440, there S+20736, source S+20844, into S+20952, density S+21060, met S+21168, made S+21276, made_at S+21384, grew_n S+21492, folded_at S+21600, last S+21708, newest S+21816, returning S+21924, lose S+22032, best S+22140, pick S+22248, landing S+22356, body_next S+22464, body_next_new S+22572, momentum S+22680, hold_p S+22683, was_p S+22686, owed_p S+22689, room_s S+22692, advance S+22694, moved S+22697, going S+22698, blocked S+22699, on S+22700, body_head S+22701, body_size S+22702, gate S+22703, across C+0, opposite C+1296, unit C+2592, offset C+2628, bright C+2664, mass C+2676, moves C+2677, choose_polarity C+2678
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
  atomicStore(&S_[22697 + s], 0);
  atomicStore(&S_[22700 + s], 1);
}

@compute @workgroup_size(64) fn rule0(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  var o: i32 = C[0 + r];
  if ((o > r)) {
    if (((atomicLoad(&S_[20736 + (r / W)]) == 1) && (atomicLoad(&S_[20736 + (o / W)]) == 1))) {
      var flip: i32 = (rnd(31, r) % 2);
      var a: i32 = select(o, r, (flip == 0));
      var b: i32 = select(r, o, (flip == 0));
      if (((atomicLoad(&S_[0 + a]) > 0) && (atomicLoad(&S_[0 + b]) > 0))) {
        if ((atomicLoad(&S_[1296 + a]) == atomicLoad(&S_[1296 + b]))) {
          atomicAdd(&S_[18144 + a], 1);
          atomicAdd(&S_[19440 + a], 1);
          atomicAdd(&S_[18144 + b], 1);
          atomicAdd(&S_[19440 + b], 1);
          var v0: i32 = C[0 + a];
          if ((v0 >= 0)) {
            var v1: i32 = (v0 / W);
            if ((atomicLoad(&S_[20736 + v1]) != 1)) {
              atomicStore(&S_[20736 + v1], 2);
            } else {
              atomicAdd(&S_[21492 + v1], 1);
              var v2: i32 = v1;
              for (var i: i32 = 0; i < 64; i++) {
                if ((v2 >= 0)) {
                  atomicAdd(&S_[21060 + v2], 1);
                  v2 = atomicLoad(&S_[20952 + v2]);
                }
              }
            }
          }
        } else {
          atomicAdd(&S_[9072 + a], 1);
          atomicAdd(&S_[9072 + b], 1);
          var v3: i32 = (a / W);
          var v4: i32 = (b / W);
          atomicAdd(&S_[3888 + a], 1);
          atomicStore(&S_[6480 + a], (U.tick + 1));
          atomicAdd(&S_[21168 + v3], 1);
          atomicAdd(&S_[21168 + v4], 1);
          if (((atomicLoad(&S_[20952 + v3]) < 0) && (atomicLoad(&S_[20952 + v4]) < 0))) {
            atomicStore(&S_[11664 + a], (1 + rnd(30, r)));
          }
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule0_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[20736 + n]) == 2)) {
    atomicStore(&S_[20736 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule0_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if (((atomicLoad(&S_[9072 + r]) > 0) || (atomicLoad(&S_[10368 + r]) > 0))) {
    atomicStore(&S_[0 + r], select(1, 0, (atomicLoad(&S_[9072 + r]) > 0)));
    atomicStore(&S_[9072 + r], 0);
    atomicStore(&S_[10368 + r], 0);
  }
  if ((atomicLoad(&S_[15552 + r]) > 0)) {
    atomicStore(&S_[1296 + r], max((-1), min(1, atomicLoad(&S_[14256 + r]))));
    atomicStore(&S_[14256 + r], 0);
    atomicStore(&S_[15552 + r], 0);
  }
  if ((atomicLoad(&S_[19440 + r]) > 0)) {
    atomicStore(&S_[2592 + r], max(0, min(1, atomicLoad(&S_[18144 + r]))));
    atomicStore(&S_[18144 + r], 0);
    atomicStore(&S_[19440 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[1296 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[2592 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule0_coin(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[11664 + r]) > 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((u != v)) {
      atomicMax(&S_[22140 + u], atomicLoad(&S_[11664 + r]));
      atomicMax(&S_[22140 + v], atomicLoad(&S_[11664 + r]));
    }
  }
}

@compute @workgroup_size(64) fn rule0_pick(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[11664 + r]) > 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((atomicLoad(&S_[22140 + u]) == atomicLoad(&S_[11664 + r]))) {
      atomicMax(&S_[22248 + u], (r + 1));
    }
    if ((atomicLoad(&S_[22140 + v]) == atomicLoad(&S_[11664 + r]))) {
      atomicMax(&S_[22248 + v], (r + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule0_take(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var r: i32 = (atomicLoad(&S_[22248 + n]) - 1);
  if ((r >= 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((((n == u) && (atomicLoad(&S_[22248 + v]) == (r + 1))) && (u != v))) {
      var body: i32 = atomicLoad(&S_[20844 + v]);
      var free: i32 = 1;
      if ((body >= 0)) {
        free = 0;
        if ((atomicLoad(&S_[20844 + u]) != body)) {
          var dd: i32 = (r - ((r / W) * W));
          atomicSub(&S_[22680 + (body * 3)], C[2628 + (dd * 3)]);
          atomicSub(&S_[22680 + ((body * 3) + 1)], C[2628 + ((dd * 3) + 1)]);
          atomicSub(&S_[22680 + ((body * 3) + 2)], C[2628 + ((dd * 3) + 2)]);
        }
      }
      if ((free == 1)) {
        atomicStore(&S_[22356 + n], (v + 1));
      }
    }
  }
}

@compute @workgroup_size(64) fn rule0_fold(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var v: i32 = (atomicLoad(&S_[22356 + n]) - 1);
  if ((v >= 0)) {
    atomicStore(&S_[20952 + v], n);
    atomicStore(&S_[21600 + v], U.tick);
    atomicAdd(&S_[21060 + n], atomicLoad(&S_[21060 + v]));
    if ((atomicLoad(&S_[20844 + v]) >= 0)) {
      atomicStore(&S_[20844 + n], atomicLoad(&S_[20844 + v]));
      atomicStore(&S_[20844 + v], (-1));
    }
  }
}

@compute @workgroup_size(64) fn rule0_clear(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[22140 + n], 0);
  atomicStore(&S_[22248 + n], 0);
  atomicStore(&S_[22356 + n], 0);
}

@compute @workgroup_size(64) fn rule0_offered(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[11664 + r], 0);
}

@compute @workgroup_size(64) fn rule0_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[21708 + n], 0);
  atomicStore(&S_[21816 + n], 0);
}

@compute @workgroup_size(64) fn rule0_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[20952 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[21816 + k], (atomicLoad(&S_[21600 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule0_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[20952 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[21816 + k]) == (atomicLoad(&S_[21600 + n]) + 1))) {
      atomicMax(&S_[21708 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule1(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[20736 + (r / W)]) == 1)) {
    if ((atomicLoad(&S_[0 + r]) > 0)) {
      var v0: i32 = select(0, 1, (atomicLoad(&S_[2592 + r]) == 1));
      var v1: i32 = C[1296 + r];
      var v2: i32 = C[0 + v1];
      var v3: i32 = select((-1), C[1296 + max(v2, 0)], (v2 >= 0));
      var v4: i32 = C[0 + r];
      var v5: i32 = select((-1), C[1296 + max(v4, 0)], (v4 >= 0));
      var v6: i32 = select(v5, v3, (v0 == 1));
      if ((v6 >= 0)) {
        atomicAdd(&S_[7776 + v6], atomicLoad(&S_[0 + r]));
        atomicStore(&S_[5184 + v6], (r + 1));
        atomicAdd(&S_[12960 + v6], atomicLoad(&S_[1296 + r]));
        var v7: i32 = (v6 / W);
        if ((atomicLoad(&S_[20736 + v7]) != 1)) {
          atomicStore(&S_[20736 + v7], 2);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule1_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[20736 + n]) == 2)) {
    atomicStore(&S_[20736 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule2(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[20736 + (r / W)]) == 1)) {
    if ((1 == 1)) {
      atomicStore(&S_[0 + r], min(atomicLoad(&S_[7776 + r]), 1));
      atomicStore(&S_[1296 + r], select(0, max((-1), min(1, atomicLoad(&S_[12960 + r]))), (atomicLoad(&S_[0 + r]) > 0)));
      atomicStore(&S_[12960 + r], 0);
      if ((atomicLoad(&S_[1296 + r]) == 0)) {
        atomicStore(&S_[0 + r], 0);
      }
      atomicStore(&S_[2592 + r], 0);
      atomicStore(&S_[7776 + r], 0);
    }
  }
}

@compute @workgroup_size(64) fn rule3(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[20736 + n]) == 1)) {
    var v0: i32 = 0;
    for (var v1: i32 = 0; v1 < W; v1++) {
      var v2: i32 = ((n * W) + v1);
      v0 = (v0 + atomicLoad(&S_[0 + v2]));
    }
    if (((atomicLoad(&S_[20844 + n]) < 0) && (v0 == 0))) {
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
        atomicStore(&S_[3888 + v9], 0);
      }
      var v10: i32 = select(n, (atomicLoad(&S_[21708 + n]) - 1), (atomicLoad(&S_[20952 + n]) < 0));
      if ((v10 >= 0)) {
        atomicStore(&S_[21924 + v10], 1);
      } else {
        var v11: i32 = (-1);
        for (var v12: i32 = 0; v12 < W; v12++) {
          var v13: i32 = ((n * W) + v12);
          var v14: i32 = C[0 + v13];
          if (((v11 < 0) && (v14 >= 0))) {
            var v15: i32 = (v14 / W);
            if ((atomicLoad(&S_[20736 + v15]) != 1)) {
              v11 = v15;
            }
          }
        }
        if ((v11 >= 0)) {
          atomicStore(&S_[20736 + v11], 2);
        } else {
          atomicAdd(&S_[21060 + n], 1);
        }
      }
      atomicAdd(&S_[21276 + n], 1);
      atomicStore(&S_[21384 + n], (U.tick + 1));
      for (var v16: i32 = 0; v16 < W; v16++) {
        var v17: i32 = ((n * W) + v16);
        atomicAdd(&S_[10368 + v17], 1);
      }
      for (var v18: i32 = 0; v18 < W; v18++) {
        var v19: i32 = ((n * W) + v18);
        atomicAdd(&S_[14256 + v19], v7);
        atomicAdd(&S_[15552 + v19], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[20736 + n]) == 2)) {
    atomicStore(&S_[20736 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule3_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if (((atomicLoad(&S_[9072 + r]) > 0) || (atomicLoad(&S_[10368 + r]) > 0))) {
    atomicStore(&S_[0 + r], select(1, 0, (atomicLoad(&S_[9072 + r]) > 0)));
    atomicStore(&S_[9072 + r], 0);
    atomicStore(&S_[10368 + r], 0);
  }
  if ((atomicLoad(&S_[15552 + r]) > 0)) {
    atomicStore(&S_[1296 + r], max((-1), min(1, atomicLoad(&S_[14256 + r]))));
    atomicStore(&S_[14256 + r], 0);
    atomicStore(&S_[15552 + r], 0);
  }
  if ((atomicLoad(&S_[19440 + r]) > 0)) {
    atomicStore(&S_[2592 + r], max(0, min(1, atomicLoad(&S_[18144 + r]))));
    atomicStore(&S_[18144 + r], 0);
    atomicStore(&S_[19440 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[1296 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[2592 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule3_lose(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[21924 + n]) == 1)) {
    var k: i32 = atomicLoad(&S_[20952 + n]);
    var on: i32 = select(0, 1, (k >= 0));
    for (var i: i32 = 0; i < 64; i++) {
      if ((on == 1)) {
        atomicAdd(&S_[22032 + k], atomicLoad(&S_[21060 + n]));
        if (((atomicLoad(&S_[21924 + k]) == 1) || (atomicLoad(&S_[20952 + k]) < 0))) {
          on = 0;
        } else {
          k = atomicLoad(&S_[20952 + k]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3_return(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicSub(&S_[21060 + n], atomicLoad(&S_[22032 + n]));
  atomicStore(&S_[22032 + n], 0);
  if ((atomicLoad(&S_[21924 + n]) == 1)) {
    atomicStore(&S_[20952 + n], (-1));
    atomicStore(&S_[21924 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule3_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[21708 + n], 0);
  atomicStore(&S_[21816 + n], 0);
}

@compute @workgroup_size(64) fn rule3_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[20952 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[21816 + k], (atomicLoad(&S_[21600 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule3_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[20952 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[21816 + k]) == (atomicLoad(&S_[21600 + n]) + 1))) {
      atomicMax(&S_[21708 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule4(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[20736 + (r / W)]) == 1)) {
    var v0: i32 = (r / W);
    var v1: i32 = atomicLoad(&S_[20844 + v0]);
    var v2: i32 = 0;
    if ((v1 >= 0)) {
      if (((((atomicLoad(&S_[22700 + v1]) > 0) && (atomicLoad(&S_[22697 + v1]) == 0)) && (atomicLoad(&S_[22703 + (((v1 * W) + r) - (v0 * W))]) > 0)) && (rnd(80, r) < C[2664 + (((v1 * W) + r) - (v0 * W))]))) {
        v2 = 1;
      }
    }
    if ((v2 == 1)) {
      var v3: i32 = C[0 + r];
      var v4: i32 = select((-1), C[1296 + max(v3, 0)], (v3 >= 0));
      if ((v4 >= 0)) {
        atomicAdd(&S_[10368 + v4], 1);
      }
      var v5: i32 = C[0 + r];
      var v6: i32 = select((-1), C[1296 + max(v5, 0)], (v5 >= 0));
      var v7: i32 = (r / W);
      var v8: i32 = atomicLoad(&S_[20844 + v7]);
      var v9: i32 = select(0, C[2678 + ((max(v8, 0) * W) + (r - ((r / W) * W)))], (v8 >= 0));
      if ((v6 >= 0)) {
        atomicAdd(&S_[14256 + v6], v9);
        atomicAdd(&S_[15552 + v6], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule4_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if (((atomicLoad(&S_[9072 + r]) > 0) || (atomicLoad(&S_[10368 + r]) > 0))) {
    atomicStore(&S_[0 + r], select(1, 0, (atomicLoad(&S_[9072 + r]) > 0)));
    atomicStore(&S_[9072 + r], 0);
    atomicStore(&S_[10368 + r], 0);
  }
  if ((atomicLoad(&S_[15552 + r]) > 0)) {
    atomicStore(&S_[1296 + r], max((-1), min(1, atomicLoad(&S_[14256 + r]))));
    atomicStore(&S_[14256 + r], 0);
    atomicStore(&S_[15552 + r], 0);
  }
  if ((atomicLoad(&S_[19440 + r]) > 0)) {
    atomicStore(&S_[2592 + r], max(0, min(1, atomicLoad(&S_[18144 + r]))));
    atomicStore(&S_[18144 + r], 0);
    atomicStore(&S_[19440 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[1296 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[2592 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule5(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  atomicStore(&S_[22698 + s], 0);
  atomicStore(&S_[22699 + s], 0);
  var k: i32 = atomicLoad(&S_[22701 + s]);
  var seen: i32 = 0;
  var fired: i32 = 0;
  var grew: i32 = 0;
  for (var i: i32 = 0; i < atomicLoad(&S_[22702 + s]); i++) {
    if ((k >= 0)) {
      for (var d: i32 = 0; d < W; d++) {
        var o: i32 = C[0 + ((k * W) + d)];
        if ((o >= 0)) {
          var q: i32 = (o / W);
          if ((atomicLoad(&S_[20844 + q]) != s)) {
            seen = (seen + 1);
            if ((atomicLoad(&S_[21384 + q]) == (U.tick + 1))) {
              fired = (fired + 1);
            }
            grew = (grew + atomicLoad(&S_[21492 + q]));
          }
        }
      }
      k = atomicLoad(&S_[22464 + k]);
    }
  }
  atomicStore(&S_[22692 + (s * 2)], ((atomicLoad(&S_[22692 + (s * 2)]) - (atomicLoad(&S_[22692 + (s * 2)]) / 256)) + ((fired * 4096) / max(1, seen))));
  atomicStore(&S_[22692 + ((s * 2) + 1)], ((atomicLoad(&S_[22692 + ((s * 2) + 1)]) - (atomicLoad(&S_[22692 + ((s * 2) + 1)]) / 256)) + ((grew * 4096) / max(1, seen))));
  var a0: i32 = (((atomicLoad(&S_[22692 + (s * 2)]) / 256) * (atomicLoad(&S_[22692 + ((s * 2) + 1)]) / 256)) / (4096 * 3));
  for (var i: i32 = 0; i < 3; i++) {
    var kick: i32 = (atomicLoad(&S_[22680 + ((s * 3) + i)]) - atomicLoad(&S_[22686 + ((s * 3) + i)]));
    atomicStore(&S_[22683 + ((s * 3) + i)], ((atomicLoad(&S_[22683 + ((s * 3) + i)]) - (atomicLoad(&S_[22683 + ((s * 3) + i)]) / 256)) + (max((-64), min(64, kick)) * 4096)));
  }
  var hx: i32 = max((-26000), min(26000, (atomicLoad(&S_[22683 + (s * 3)]) / 256)));
  var hy: i32 = max((-26000), min(26000, (atomicLoad(&S_[22683 + ((s * 3) + 1)]) / 256)));
  var hz: i32 = max((-26000), min(26000, (atomicLoad(&S_[22683 + ((s * 3) + 2)]) / 256)));
  var g: i32 = root((((hx * hx) + (hy * hy)) + (hz * hz)));
  var nu: i32 = 0;
  if ((g > 0)) {
    var r: i32 = min(500000, (((a0 * 4096) / g) * max(1, C[2676 + s])));
    nu = (root((4096 * (1024 + r))) - 2048);
  }
  for (var i: i32 = 0; i < 3; i++) {
    var h: i32 = max((-26000), min(26000, (atomicLoad(&S_[22683 + ((s * 3) + i)]) / 256)));
    atomicAdd(&S_[22689 + ((s * 3) + i)], ((nu * h) / 4096));
    var whole: i32 = 0;
    if ((atomicLoad(&S_[22689 + ((s * 3) + i)]) >= 4096)) {
      whole = (atomicLoad(&S_[22689 + ((s * 3) + i)]) / 4096);
    }
    if ((atomicLoad(&S_[22689 + ((s * 3) + i)]) <= (-4096))) {
      whole = (0 - ((0 - atomicLoad(&S_[22689 + ((s * 3) + i)])) / 4096));
    }
    atomicAdd(&S_[22680 + ((s * 3) + i)], whole);
    atomicSub(&S_[22689 + ((s * 3) + i)], (whole * 4096));
    atomicStore(&S_[22686 + ((s * 3) + i)], atomicLoad(&S_[22680 + ((s * 3) + i)]));
  }
  if ((C[2677 + s] > 0)) {
    var px: i32 = atomicLoad(&S_[22680 + (s * 3)]);
    var py: i32 = atomicLoad(&S_[22680 + ((s * 3) + 1)]);
    var pz: i32 = atomicLoad(&S_[22680 + ((s * 3) + 2)]);
    var most: i32 = max(max(C[2676 + s], max(px, (0 - px))), max(max(py, (0 - py)), max(pz, (0 - pz))));
    var fine: i32 = max(1, (20000 / max(1, most)));
    var m: i32 = (C[2676 + s] * fine);
    px = (px * fine);
    py = (py * fine);
    pz = (pz * fine);
    var size: i32 = max(1, root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))));
    atomicAdd(&S_[22694 + (s * 3)], ((px * 1024) / size));
    atomicAdd(&S_[22694 + ((s * 3) + 1)], ((py * 1024) / size));
    atomicAdd(&S_[22694 + ((s * 3) + 2)], ((pz * 1024) / size));
    most = 0;
    for (var d: i32 = 0; d < WAYS; d++) {
      var along: i32 = (((atomicLoad(&S_[22694 + (s * 3)]) * C[2628 + (d * 3)]) + (atomicLoad(&S_[22694 + ((s * 3) + 1)]) * C[2628 + ((d * 3) + 1)])) + (atomicLoad(&S_[22694 + ((s * 3) + 2)]) * C[2628 + ((d * 3) + 2)]));
      if (((along > most) && (along >= (1024 * (((C[2628 + (d * 3)] * C[2628 + (d * 3)]) + (C[2628 + ((d * 3) + 1)] * C[2628 + ((d * 3) + 1)])) + (C[2628 + ((d * 3) + 2)] * C[2628 + ((d * 3) + 2)])))))) {
        most = along;
        atomicStore(&S_[22698 + s], (d + 1));
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_room(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[21492 + n], 0);
}

@compute @workgroup_size(64) fn rule5_claim(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var best: i32 = 0;
  for (var e: i32 = 0; e < W; e++) {
    var q: i32 = C[0 + ((n * W) + e)];
    if ((q >= 0)) {
      var o: i32 = (q / W);
      var s: i32 = atomicLoad(&S_[20844 + o]);
      if ((s >= 0)) {
        if ((atomicLoad(&S_[22698 + s]) > 0)) {
          var a: i32 = C[0 + (((o * W) + atomicLoad(&S_[22698 + s])) - 1)];
          if ((a >= 0)) {
            if (((a / W) == n)) {
              best = max(best, (s + 1));
            }
          }
        }
      }
    }
  }
  atomicStore(&S_[22356 + n], best);
}

@compute @workgroup_size(64) fn rule5_ahead(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[20844 + n]);
  if ((s >= 0)) {
    if ((atomicLoad(&S_[22698 + s]) > 0)) {
      var q: i32 = C[0 + (((n * W) + atomicLoad(&S_[22698 + s])) - 1)];
      var free: i32 = 0;
      if ((q >= 0)) {
        var m: i32 = (q / W);
        if ((((atomicLoad(&S_[20844 + m]) < 0) || (atomicLoad(&S_[20844 + m]) == s)) && (atomicLoad(&S_[22356 + m]) == (s + 1)))) {
          free = 1;
        }
        var nx: i32 = atomicLoad(&S_[22464 + n]);
        var nn: i32 = (-1);
        if ((nx >= 0)) {
          var q2: i32 = C[0 + (((nx * W) + atomicLoad(&S_[22698 + s])) - 1)];
          if ((q2 >= 0)) {
            nn = (q2 / W);
          }
        }
        if ((free == 1)) {
          atomicStore(&S_[22572 + m], nn);
        }
      }
      if ((free == 0)) {
        atomicStore(&S_[22699 + s], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_step(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[20844 + n]);
  if ((s >= 0)) {
    if (((atomicLoad(&S_[22698 + s]) > 0) && (atomicLoad(&S_[22699 + s]) == 0))) {
      atomicStore(&S_[20844 + n], (-1));
    }
  }
}

@compute @workgroup_size(64) fn rule5_land(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = (atomicLoad(&S_[22356 + n]) - 1);
  if ((s >= 0)) {
    if ((atomicLoad(&S_[22699 + s]) == 0)) {
      atomicStore(&S_[20844 + n], s);
      atomicStore(&S_[20736 + n], 1);
      atomicStore(&S_[22464 + n], atomicLoad(&S_[22572 + n]));
      if ((atomicLoad(&S_[20952 + n]) >= 0)) {
        atomicStore(&S_[21924 + n], 1);
      }
    }
    atomicStore(&S_[22356 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule5_lose(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[21924 + n]) == 1)) {
    var k: i32 = atomicLoad(&S_[20952 + n]);
    var on: i32 = select(0, 1, (k >= 0));
    for (var i: i32 = 0; i < 64; i++) {
      if ((on == 1)) {
        atomicAdd(&S_[22032 + k], atomicLoad(&S_[21060 + n]));
        if (((atomicLoad(&S_[21924 + k]) == 1) || (atomicLoad(&S_[20952 + k]) < 0))) {
          on = 0;
        } else {
          k = atomicLoad(&S_[20952 + k]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_return(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicSub(&S_[21060 + n], atomicLoad(&S_[22032 + n]));
  atomicStore(&S_[22032 + n], 0);
  if ((atomicLoad(&S_[21924 + n]) == 1)) {
    atomicStore(&S_[20952 + n], (-1));
    atomicStore(&S_[21924 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule5_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[21708 + n], 0);
  atomicStore(&S_[21816 + n], 0);
}

@compute @workgroup_size(64) fn rule5_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[20952 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[21816 + k], (atomicLoad(&S_[21600 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule5_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[20952 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[21816 + k]) == (atomicLoad(&S_[21600 + n]) + 1))) {
      atomicMax(&S_[21708 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule5_moved(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  if (((atomicLoad(&S_[22698 + s]) > 0) && (atomicLoad(&S_[22699 + s]) == 0))) {
    atomicStore(&S_[22697 + s], atomicLoad(&S_[22698 + s]));
    var h: i32 = C[0 + (((atomicLoad(&S_[22701 + s]) * W) + atomicLoad(&S_[22698 + s])) - 1)];
    if ((h >= 0)) {
      atomicStore(&S_[22701 + s], (h / W));
    }
    for (var i: i32 = 0; i < 3; i++) {
      atomicSub(&S_[22694 + ((s * 3) + i)], (1024 * C[2628 + (((atomicLoad(&S_[22698 + s]) - 1) * 3) + i)]));
    }
  }
}
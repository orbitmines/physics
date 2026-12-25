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
//       a.behind.leaving.grow if !(a.behind.active)
//       b.behind.leaving.grow if !(b.behind.active)
//       a.vertex.fold(b.vertex)
//     }
//   }
//
//   rule /c "Movement, steered" | σ (x: Ray{active}) => x.hand(x.bounced == 1 ? x.behind.steps : x.steered.steps)
//
//   rule /t "Refraction" | ν (x: Vertex) => x.trade
//
//   rule /M.2 "Creation" | ν (x: Vertex) => x.unfold if x.lights_around
//
//   rule /S.1 "Emission" (x: 1 Boundary{emits & vertex.source.spare}) => {
//     s := x.vertex.source
//     out := x.ray
//     if out != None {
//       out.activate
//       out.polarity = s.choose("polarity")(x.ray.exit)
//       out.charge = s.choose("charge")(x.ray.exit)
//       s.momentum = s.momentum - x.ray.along
//     }
//   }
//
//   rule /S.v "Transport" (x: Source{moves}) => x.move
// }
//
//
// One thread each of what a kernel is over, in this order every tick: begin rule0 rule0_there rule0_done rule0_coin rule0_pick rule0_take rule0_fold rule0_clear rule0_offered rule0_held rule0_newest rule0_last rule1 rule1_there rule1_land rule2 rule3 rule3_done rule3_lose rule3_return rule3_held rule3_newest rule3_last rule3_there rule4 rule4_done rule5 rule5_room rule5_claim rule5_ahead rule5_step rule5_land rule5_lose rule5_return rule5_held rule5_newest rule5_last rule5_moved
// S_ holds 29221 numbers and C 2702: active S+0, polarity S+1296, charge S+2592, bounced S+3888, trade_of S+5184, folds S+6480, came S+7776, struck S+9072, arriving S+10368, took S+11664, gave S+12960, offer S+14256, arriving_polarity S+15552, put_polarity S+16848, wrote_polarity S+18144, arriving_charge S+19440, put_charge S+20736, wrote_charge S+22032, arriving_bounced S+23328, put_bounced S+24624, wrote_bounced S+25920, flip_polarity S+27216, flip_charge S+27228, there S+27240, source S+27348, into S+27456, density S+27564, met S+27672, made S+27780, made_at S+27888, grew_n S+27996, folded_at S+28104, last S+28212, newest S+28320, returning S+28428, lose S+28536, best S+28644, pick S+28752, landing S+28860, body_next S+28968, body_next_new S+29076, momentum S+29184, hold_p S+29187, was_p S+29190, owed_p S+29193, room_s S+29196, advance S+29198, moved S+29201, stand S+29202, going S+29203, blocked S+29204, on S+29205, body_head S+29206, body_size S+29207, gate S+29208, across C+0, opposite C+1296, unit C+2592, offset C+2628, bright C+2664, mass C+2676, weighs S+29220, moves C+2677, choose_polarity C+2678, choose_charge C+2690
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
  atomicStore(&S_[29205 + s], 1);
}

@compute @workgroup_size(64) fn rule0(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  var o: i32 = C[0 + r];
  if ((o > r)) {
    if (((atomicLoad(&S_[27240 + (r / W)]) == 1) && (atomicLoad(&S_[27240 + (o / W)]) == 1))) {
      var flip: i32 = (rnd(31, r) % 2);
      var a: i32 = select(o, r, (flip == 0));
      var b: i32 = select(r, o, (flip == 0));
      if (((atomicLoad(&S_[0 + a]) > 0) && (atomicLoad(&S_[0 + b]) > 0))) {
        if ((atomicLoad(&S_[1296 + a]) == atomicLoad(&S_[1296 + b]))) {
          atomicAdd(&S_[24624 + a], 1);
          atomicAdd(&S_[25920 + a], 1);
          atomicAdd(&S_[24624 + b], 1);
          atomicAdd(&S_[25920 + b], 1);
          var v0: i32 = C[0 + a];
          if ((v0 >= 0)) {
            var v1: i32 = (v0 / W);
            if ((atomicLoad(&S_[27240 + v1]) != 1)) {
              atomicStore(&S_[27240 + v1], 2);
            } else {
              atomicAdd(&S_[27996 + v1], 1);
              var v2: i32 = v1;
              for (var i: i32 = 0; i < 64; i++) {
                if ((v2 >= 0)) {
                  atomicAdd(&S_[27564 + v2], 1);
                  v2 = atomicLoad(&S_[27456 + v2]);
                }
              }
            }
          }
        } else {
          atomicAdd(&S_[11664 + a], 1);
          atomicAdd(&S_[11664 + b], 1);
          var v3: i32 = C[1296 + a];
          if (!(atomicLoad(&S_[0 + v3]) > 0)) {
            var v4: i32 = C[1296 + a];
            var v5: i32 = C[0 + v4];
            if ((v5 >= 0)) {
              var v6: i32 = (v5 / W);
              if ((atomicLoad(&S_[27240 + v6]) != 1)) {
                atomicStore(&S_[27240 + v6], 2);
              } else {
                atomicAdd(&S_[27996 + v6], 1);
                var v7: i32 = v6;
                for (var i: i32 = 0; i < 64; i++) {
                  if ((v7 >= 0)) {
                    atomicAdd(&S_[27564 + v7], 1);
                    v7 = atomicLoad(&S_[27456 + v7]);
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
              if ((atomicLoad(&S_[27240 + v11]) != 1)) {
                atomicStore(&S_[27240 + v11], 2);
              } else {
                atomicAdd(&S_[27996 + v11], 1);
                var v12: i32 = v11;
                for (var i: i32 = 0; i < 64; i++) {
                  if ((v12 >= 0)) {
                    atomicAdd(&S_[27564 + v12], 1);
                    v12 = atomicLoad(&S_[27456 + v12]);
                  }
                }
              }
            }
          }
          var v13: i32 = (a / W);
          var v14: i32 = (b / W);
          atomicAdd(&S_[6480 + a], 1);
          atomicStore(&S_[9072 + a], (U.tick + 1));
          atomicAdd(&S_[27672 + v13], 1);
          atomicAdd(&S_[27672 + v14], 1);
          if (((atomicLoad(&S_[27456 + v13]) < 0) && (atomicLoad(&S_[27456 + v14]) < 0))) {
            atomicStore(&S_[14256 + a], (1 + rnd(30, r)));
          }
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule0_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[27240 + n]) == 2)) {
    atomicStore(&S_[27240 + n], 1);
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
  if ((atomicLoad(&S_[18144 + r]) > 0)) {
    atomicStore(&S_[1296 + r], max((-1), min(1, atomicLoad(&S_[16848 + r]))));
    atomicStore(&S_[16848 + r], 0);
    atomicStore(&S_[18144 + r], 0);
  }
  if ((atomicLoad(&S_[22032 + r]) > 0)) {
    atomicStore(&S_[2592 + r], max((-1), min(1, atomicLoad(&S_[20736 + r]))));
    atomicStore(&S_[20736 + r], 0);
    atomicStore(&S_[22032 + r], 0);
  }
  if ((atomicLoad(&S_[25920 + r]) > 0)) {
    atomicStore(&S_[3888 + r], max(0, min(1, atomicLoad(&S_[24624 + r]))));
    atomicStore(&S_[24624 + r], 0);
    atomicStore(&S_[25920 + r], 0);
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
      atomicMax(&S_[28644 + u], atomicLoad(&S_[14256 + r]));
      atomicMax(&S_[28644 + v], atomicLoad(&S_[14256 + r]));
    }
  }
}

@compute @workgroup_size(64) fn rule0_pick(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[14256 + r]) > 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((atomicLoad(&S_[28644 + u]) == atomicLoad(&S_[14256 + r]))) {
      atomicMax(&S_[28752 + u], (r + 1));
    }
    if ((atomicLoad(&S_[28644 + v]) == atomicLoad(&S_[14256 + r]))) {
      atomicMax(&S_[28752 + v], (r + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule0_take(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var r: i32 = (atomicLoad(&S_[28752 + n]) - 1);
  if ((r >= 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((((n == u) && (atomicLoad(&S_[28752 + v]) == (r + 1))) && (u != v))) {
      var body: i32 = atomicLoad(&S_[27348 + v]);
      var free: i32 = 1;
      if ((body >= 0)) {
        free = 0;
        if ((atomicLoad(&S_[27348 + u]) != body)) {
          var dd: i32 = (r - ((r / W) * W));
          atomicSub(&S_[29184 + (body * 3)], C[2628 + (dd * 3)]);
          atomicSub(&S_[29184 + ((body * 3) + 1)], C[2628 + ((dd * 3) + 1)]);
          atomicSub(&S_[29184 + ((body * 3) + 2)], C[2628 + ((dd * 3) + 2)]);
        }
      }
      if ((free == 1)) {
        atomicStore(&S_[28860 + n], (v + 1));
      }
    }
  }
}

@compute @workgroup_size(64) fn rule0_fold(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var v: i32 = (atomicLoad(&S_[28860 + n]) - 1);
  if ((v >= 0)) {
    atomicStore(&S_[27456 + v], n);
    atomicStore(&S_[28104 + v], U.tick);
    atomicAdd(&S_[27564 + n], atomicLoad(&S_[27564 + v]));
    if ((atomicLoad(&S_[27348 + v]) >= 0)) {
      atomicStore(&S_[27348 + n], atomicLoad(&S_[27348 + v]));
      atomicStore(&S_[27348 + v], (-1));
    }
  }
}

@compute @workgroup_size(64) fn rule0_clear(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[28644 + n], 0);
  atomicStore(&S_[28752 + n], 0);
  atomicStore(&S_[28860 + n], 0);
}

@compute @workgroup_size(64) fn rule0_offered(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[14256 + r], 0);
}

@compute @workgroup_size(64) fn rule0_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[28212 + n], 0);
  atomicStore(&S_[28320 + n], 0);
}

@compute @workgroup_size(64) fn rule0_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[27456 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[28320 + k], (atomicLoad(&S_[28104 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule0_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[27456 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[28320 + k]) == (atomicLoad(&S_[28104 + n]) + 1))) {
      atomicMax(&S_[28212 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule1(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[27240 + (r / W)]) == 1)) {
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
        atomicAdd(&S_[15552 + v18], atomicLoad(&S_[1296 + r]));
        atomicAdd(&S_[19440 + v18], atomicLoad(&S_[2592 + r]));
        var v19: i32 = (v18 / W);
        if ((atomicLoad(&S_[27240 + v19]) != 1)) {
          atomicStore(&S_[27240 + v19], 2);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule1_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[27240 + n]) == 2)) {
    atomicStore(&S_[27240 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule1_land(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[0 + r], min(atomicLoad(&S_[10368 + r]), 1));
  atomicStore(&S_[1296 + r], select(0, max((-1), min(1, atomicLoad(&S_[15552 + r]))), (atomicLoad(&S_[0 + r]) > 0)));
  atomicStore(&S_[15552 + r], 0);
  if ((atomicLoad(&S_[1296 + r]) == 0)) {
    atomicStore(&S_[0 + r], 0);
  }
  atomicStore(&S_[2592 + r], select(0, max((-1), min(1, atomicLoad(&S_[19440 + r]))), (atomicLoad(&S_[0 + r]) > 0)));
  atomicStore(&S_[19440 + r], 0);
  atomicStore(&S_[3888 + r], 0);
  atomicStore(&S_[10368 + r], 0);
}

@compute @workgroup_size(64) fn rule2(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[27240 + n]) == 1)) {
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
      if (((rnd(59, ((n * 33) + k)) % 2) == 0)) {
        var a: i32 = ((n * W) + atomicLoad(&S_[5184 + (k * 4)]));
        var b: i32 = ((n * W) + atomicLoad(&S_[5184 + ((k * 4) + 1)]));
        var e: i32 = ((n * W) + atomicLoad(&S_[5184 + ((k * 4) + 2)]));
        var f: i32 = ((n * W) + atomicLoad(&S_[5184 + ((k * 4) + 3)]));
        if (((((atomicLoad(&S_[0 + a]) > 0) && (atomicLoad(&S_[0 + b]) > 0)) && (atomicLoad(&S_[0 + e]) == 0)) && (atomicLoad(&S_[0 + f]) == 0))) {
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
        } else {
          if (((((atomicLoad(&S_[0 + a]) == 0) && (atomicLoad(&S_[0 + b]) == 0)) && (atomicLoad(&S_[0 + e]) > 0)) && (atomicLoad(&S_[0 + f]) > 0))) {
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
  if (((atomicLoad(&S_[27240 + n]) == 1) && (1 == 1))) {
    var ok: i32 = 1;
    var any: i32 = 0;
    for (var d: i32 = 0; d < W; d++) {
      var r: i32 = ((n * W) + d);
      var b: i32 = C[1296 + r];
      if (((atomicLoad(&S_[0 + r]) == 0) && (atomicLoad(&S_[0 + b]) == 0))) {
        any = 1;
        var q: i32 = C[0 + r];
        if (((q >= 0) && (atomicLoad(&S_[27240 + (q / W)]) == 1))) {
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
          if (((q >= 0) && (atomicLoad(&S_[27240 + (q / W)]) == 1))) {
            atomicAdd(&S_[12960 + C[1296 + q]], 1);
            atomicAdd(&S_[16848 + C[1296 + q]], (select((-1), 1, ((rnd(78, min(r, b)) % 2) == 0)) * select((-1), 1, (r < b))));
          }
        }
      }
      if ((0 == 0)) {
        for (var v0: i32 = 0; v0 < W; v0++) {
          var v1: i32 = ((n * W) + v0);
          atomicStore(&S_[6480 + v1], 0);
        }
        var v2: i32 = select(n, (atomicLoad(&S_[28212 + n]) - 1), (atomicLoad(&S_[27456 + n]) < 0));
        if ((v2 >= 0)) {
          atomicStore(&S_[28428 + v2], 1);
        } else {
          var v3: i32 = (-1);
          for (var v4: i32 = 0; v4 < W; v4++) {
            var v5: i32 = ((n * W) + v4);
            var v6: i32 = C[0 + v5];
            if (((v3 < 0) && (v6 >= 0))) {
              var v7: i32 = (v6 / W);
              if ((atomicLoad(&S_[27240 + v7]) != 1)) {
                v3 = v7;
              }
            }
          }
          if ((v3 >= 0)) {
            atomicStore(&S_[27240 + v3], 2);
          } else {
            atomicAdd(&S_[27564 + n], 1);
          }
        }
        atomicAdd(&S_[27780 + n], 1);
        atomicStore(&S_[27888 + n], (U.tick + 1));
      }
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
    atomicStore(&S_[1296 + r], select(select(select((-1), 1, ((rnd(79, r) % 2) == 0)), (-1), (atomicLoad(&S_[16848 + r]) < 0)), 1, (atomicLoad(&S_[16848 + r]) > 0)));
    atomicStore(&S_[16848 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule3_lose(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[28428 + n]) == 1)) {
    var k: i32 = atomicLoad(&S_[27456 + n]);
    var on: i32 = select(0, 1, (k >= 0));
    for (var i: i32 = 0; i < 64; i++) {
      if ((on == 1)) {
        atomicAdd(&S_[28536 + k], atomicLoad(&S_[27564 + n]));
        if (((atomicLoad(&S_[28428 + k]) == 1) || (atomicLoad(&S_[27456 + k]) < 0))) {
          on = 0;
        } else {
          k = atomicLoad(&S_[27456 + k]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3_return(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicSub(&S_[27564 + n], atomicLoad(&S_[28536 + n]));
  atomicStore(&S_[28536 + n], 0);
  if ((atomicLoad(&S_[28428 + n]) == 1)) {
    atomicStore(&S_[27456 + n], (-1));
    atomicStore(&S_[28428 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule3_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[28212 + n], 0);
  atomicStore(&S_[28320 + n], 0);
}

@compute @workgroup_size(64) fn rule3_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[27456 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[28320 + k], (atomicLoad(&S_[28104 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule3_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[27456 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[28320 + k]) == (atomicLoad(&S_[28104 + n]) + 1))) {
      atomicMax(&S_[28212 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule3_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[27240 + n]) == 2)) {
    atomicStore(&S_[27240 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule4(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[27240 + (r / W)]) == 1)) {
    var v0: i32 = (r / W);
    var v1: i32 = atomicLoad(&S_[27348 + v0]);
    var v2: i32 = 0;
    if ((v1 >= 0)) {
      if ((((atomicLoad(&S_[29205 + v1]) > 0) && (atomicLoad(&S_[29208 + (((v1 * W) + r) - (v0 * W))]) > 0)) && (rnd(80, r) < C[2664 + (((v1 * W) + r) - (v0 * W))]))) {
        v2 = 1;
      }
    }
    var v3: i32 = (r / W);
    var v4: i32 = atomicLoad(&S_[27348 + v3]);
    if (((v2 == 1) && ((rnd(81, v4) / 2097152) < atomicLoad(&S_[29202 + v4])))) {
      var v5: i32 = (r / W);
      var v6: i32 = atomicLoad(&S_[27348 + v5]);
      if ((r >= 0)) {
        atomicAdd(&S_[12960 + r], 1);
        var v7: i32 = select(0, (C[2678 + ((max(v6, 0) * W) + (r - ((r / W) * W)))] * (1 - (2 * atomicLoad(&S_[27216 + ((max(v6, 0) * W) + (r - ((r / W) * W)))])))), (v6 >= 0));
        atomicAdd(&S_[16848 + r], v7);
        atomicAdd(&S_[18144 + r], 1);
        var v8: i32 = select(0, (C[2690 + ((max(v6, 0) * W) + (r - ((r / W) * W)))] * (1 - (2 * atomicLoad(&S_[27228 + ((max(v6, 0) * W) + (r - ((r / W) * W)))])))), (v6 >= 0));
        atomicAdd(&S_[20736 + r], v8);
        atomicAdd(&S_[22032 + r], 1);
        var v9: i32 = (r - ((r / W) * W));
        if ((v6 >= 0)) {
          atomicSub(&S_[29184 + ((v6 * 3) + 0)], C[2628 + ((v9 * 3) + 0)]);
          atomicSub(&S_[29190 + ((v6 * 3) + 0)], C[2628 + ((v9 * 3) + 0)]);
          atomicSub(&S_[29184 + ((v6 * 3) + 1)], C[2628 + ((v9 * 3) + 1)]);
          atomicSub(&S_[29190 + ((v6 * 3) + 1)], C[2628 + ((v9 * 3) + 1)]);
          atomicSub(&S_[29184 + ((v6 * 3) + 2)], C[2628 + ((v9 * 3) + 2)]);
          atomicSub(&S_[29190 + ((v6 * 3) + 2)], C[2628 + ((v9 * 3) + 2)]);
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
  if ((atomicLoad(&S_[18144 + r]) > 0)) {
    atomicStore(&S_[1296 + r], max((-1), min(1, atomicLoad(&S_[16848 + r]))));
    atomicStore(&S_[16848 + r], 0);
    atomicStore(&S_[18144 + r], 0);
  }
  if ((atomicLoad(&S_[22032 + r]) > 0)) {
    atomicStore(&S_[2592 + r], max((-1), min(1, atomicLoad(&S_[20736 + r]))));
    atomicStore(&S_[20736 + r], 0);
    atomicStore(&S_[22032 + r], 0);
  }
  if ((atomicLoad(&S_[25920 + r]) > 0)) {
    atomicStore(&S_[3888 + r], max(0, min(1, atomicLoad(&S_[24624 + r]))));
    atomicStore(&S_[24624 + r], 0);
    atomicStore(&S_[25920 + r], 0);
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
  atomicStore(&S_[29201 + s], 0);
  atomicStore(&S_[29203 + s], 0);
  atomicStore(&S_[29204 + s], 0);
  var k: i32 = atomicLoad(&S_[29206 + s]);
  var seen: i32 = 0;
  var fired: i32 = 0;
  var grew: i32 = 0;
  for (var i: i32 = 0; i < atomicLoad(&S_[29207 + s]); i++) {
    if ((k >= 0)) {
      for (var d: i32 = 0; d < W; d++) {
        var o: i32 = C[0 + ((k * W) + d)];
        if ((o >= 0)) {
          var q: i32 = (o / W);
          if ((atomicLoad(&S_[27348 + q]) != s)) {
            seen = (seen + 1);
            if ((atomicLoad(&S_[27888 + q]) == (U.tick + 1))) {
              fired = (fired + 1);
            }
            grew = (grew + atomicLoad(&S_[27996 + q]));
          }
        }
      }
      k = atomicLoad(&S_[28968 + k]);
    }
  }
  atomicStore(&S_[29196 + (s * 2)], ((atomicLoad(&S_[29196 + (s * 2)]) - (atomicLoad(&S_[29196 + (s * 2)]) / 256)) + ((fired * 4096) / max(1, seen))));
  atomicStore(&S_[29196 + ((s * 2) + 1)], ((atomicLoad(&S_[29196 + ((s * 2) + 1)]) - (atomicLoad(&S_[29196 + ((s * 2) + 1)]) / 256)) + ((grew * 4096) / max(1, seen))));
  var a0: i32 = (((atomicLoad(&S_[29196 + (s * 2)]) / 256) * (atomicLoad(&S_[29196 + ((s * 2) + 1)]) / 256)) / (4096 * 3));
  for (var i: i32 = 0; i < 3; i++) {
    var kick: i32 = (atomicLoad(&S_[29184 + ((s * 3) + i)]) - atomicLoad(&S_[29190 + ((s * 3) + i)]));
    atomicStore(&S_[29187 + ((s * 3) + i)], ((atomicLoad(&S_[29187 + ((s * 3) + i)]) - (atomicLoad(&S_[29187 + ((s * 3) + i)]) / 256)) + (max((-64), min(64, kick)) * 4096)));
  }
  var hx: i32 = max((-26000), min(26000, (atomicLoad(&S_[29187 + (s * 3)]) / 256)));
  var hy: i32 = max((-26000), min(26000, (atomicLoad(&S_[29187 + ((s * 3) + 1)]) / 256)));
  var hz: i32 = max((-26000), min(26000, (atomicLoad(&S_[29187 + ((s * 3) + 2)]) / 256)));
  var g: i32 = root((((hx * hx) + (hy * hy)) + (hz * hz)));
  var nu: i32 = 0;
  if (((g > 0) && (atomicLoad(&S_[29220 + s]) > 0))) {
    var t: i32 = ((a0 * 4096) / g);
    var part: i32 = (t / 256);
    var r: i32 = 2000000000;
    if ((part < (2000000000 / atomicLoad(&S_[29220 + s])))) {
      r = ((part * atomicLoad(&S_[29220 + s])) + (((t - (part * 256)) * atomicLoad(&S_[29220 + s])) / 256));
    }
    if ((r < 523000)) {
      nu = (root((4096 * (1024 + r))) - 2048);
    } else {
      nu = ((64 * root((1024 + r))) - 2048);
    }
  }
  for (var i: i32 = 0; i < 3; i++) {
    var h: i32 = max((-26000), min(26000, (atomicLoad(&S_[29187 + ((s * 3) + i)]) / 256)));
    atomicStore(&S_[29193 + ((s * 3) + i)], ((atomicLoad(&S_[29193 + ((s * 3) + i)]) + ((nu / 4096) * h)) + (((nu - ((nu / 4096) * 4096)) * h) / 4096)));
    var whole: i32 = 0;
    if ((atomicLoad(&S_[29193 + ((s * 3) + i)]) >= 4096)) {
      whole = (atomicLoad(&S_[29193 + ((s * 3) + i)]) / 4096);
    }
    if ((atomicLoad(&S_[29193 + ((s * 3) + i)]) <= (-4096))) {
      whole = (0 - ((0 - atomicLoad(&S_[29193 + ((s * 3) + i)])) / 4096));
    }
    atomicAdd(&S_[29184 + ((s * 3) + i)], whole);
    atomicSub(&S_[29193 + ((s * 3) + i)], (whole * 4096));
    atomicStore(&S_[29190 + ((s * 3) + i)], atomicLoad(&S_[29184 + ((s * 3) + i)]));
  }
  if ((C[2677 + s] > 0)) {
    var px: i32 = (atomicLoad(&S_[29184 + (s * 3)]) * 256);
    var py: i32 = (atomicLoad(&S_[29184 + ((s * 3) + 1)]) * 256);
    var pz: i32 = (atomicLoad(&S_[29184 + ((s * 3) + 2)]) * 256);
    var most: i32 = max(max(C[2676 + s], max(px, (0 - px))), max(max(py, (0 - py)), max(pz, (0 - pz))));
    var fine: i32 = max(1, (20000 / max(1, most)));
    var cut: i32 = max(1, (most / 20000));
    var m: i32 = ((C[2676 + s] * fine) / cut);
    px = ((px * fine) / cut);
    py = ((py * fine) / cut);
    pz = ((pz * fine) / cut);
    var size: i32 = max(1, root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))));
    atomicStore(&S_[29202 + s], ((m * 1024) / size));
    var pace: i32 = (1024 * FINE);
    if ((FINE > 1)) {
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
    }
    atomicAdd(&S_[29198 + (s * 3)], ((px * pace) / size));
    atomicAdd(&S_[29198 + ((s * 3) + 1)], ((py * pace) / size));
    atomicAdd(&S_[29198 + ((s * 3) + 2)], ((pz * pace) / size));
    most = 0;
    var ties: i32 = 0;
    for (var d: i32 = 0; d < WAYS; d++) {
      var along: i32 = (((atomicLoad(&S_[29198 + (s * 3)]) * C[2628 + (d * 3)]) + (atomicLoad(&S_[29198 + ((s * 3) + 1)]) * C[2628 + ((d * 3) + 1)])) + (atomicLoad(&S_[29198 + ((s * 3) + 2)]) * C[2628 + ((d * 3) + 2)]));
      var stepsq: i32 = (1024 * (((C[2628 + (d * 3)] * C[2628 + (d * 3)]) + (C[2628 + ((d * 3) + 1)] * C[2628 + ((d * 3) + 1)])) + (C[2628 + ((d * 3) + 2)] * C[2628 + ((d * 3) + 2)])));
      var fit: i32 = ((2 * along) - stepsq);
      if (((along >= stepsq) && (fit > 0))) {
        if ((fit > most)) {
          most = fit;
          atomicStore(&S_[29203 + s], (d + 1));
          ties = 1;
        } else {
          if ((fit == most)) {
            ties = (ties + 1);
            if (((rnd(65521, ((s * WAYS) + d)) % ties) == 0)) {
              atomicStore(&S_[29203 + s], (d + 1));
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
  atomicStore(&S_[27996 + n], 0);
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
      var s: i32 = atomicLoad(&S_[27348 + o]);
      if ((s >= 0)) {
        if ((atomicLoad(&S_[29203 + s]) > 0)) {
          var a: i32 = C[0 + (((o * W) + atomicLoad(&S_[29203 + s])) - 1)];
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
  atomicStore(&S_[28860 + n], best);
}

@compute @workgroup_size(64) fn rule5_ahead(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[27348 + n]);
  if ((s >= 0)) {
    if ((atomicLoad(&S_[29203 + s]) > 0)) {
      var q: i32 = C[0 + (((n * W) + atomicLoad(&S_[29203 + s])) - 1)];
      var free: i32 = 0;
      if ((q >= 0)) {
        var m: i32 = (q / W);
        if ((((atomicLoad(&S_[27348 + m]) < 0) || (atomicLoad(&S_[27348 + m]) == s)) && (atomicLoad(&S_[28860 + m]) == (s + 1)))) {
          free = 1;
        }
        var nx: i32 = atomicLoad(&S_[28968 + n]);
        var nn: i32 = (-1);
        if ((nx >= 0)) {
          var q2: i32 = C[0 + (((nx * W) + atomicLoad(&S_[29203 + s])) - 1)];
          if ((q2 >= 0)) {
            nn = (q2 / W);
          }
        }
        if ((free == 1)) {
          atomicStore(&S_[29076 + m], nn);
        }
      }
      if ((free == 0)) {
        atomicStore(&S_[29204 + s], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_step(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[27348 + n]);
  if ((s >= 0)) {
    if (((atomicLoad(&S_[29203 + s]) > 0) && (atomicLoad(&S_[29204 + s]) == 0))) {
      atomicStore(&S_[27348 + n], (-1));
    }
  }
}

@compute @workgroup_size(64) fn rule5_land(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = (atomicLoad(&S_[28860 + n]) - 1);
  if ((s >= 0)) {
    if ((atomicLoad(&S_[29204 + s]) == 0)) {
      atomicStore(&S_[27348 + n], s);
      atomicStore(&S_[27240 + n], 1);
      atomicStore(&S_[28968 + n], atomicLoad(&S_[29076 + n]));
      if ((atomicLoad(&S_[27456 + n]) >= 0)) {
        atomicStore(&S_[28428 + n], 1);
      }
    }
    atomicStore(&S_[28860 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule5_lose(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[28428 + n]) == 1)) {
    var k: i32 = atomicLoad(&S_[27456 + n]);
    var on: i32 = select(0, 1, (k >= 0));
    for (var i: i32 = 0; i < 64; i++) {
      if ((on == 1)) {
        atomicAdd(&S_[28536 + k], atomicLoad(&S_[27564 + n]));
        if (((atomicLoad(&S_[28428 + k]) == 1) || (atomicLoad(&S_[27456 + k]) < 0))) {
          on = 0;
        } else {
          k = atomicLoad(&S_[27456 + k]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_return(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicSub(&S_[27564 + n], atomicLoad(&S_[28536 + n]));
  atomicStore(&S_[28536 + n], 0);
  if ((atomicLoad(&S_[28428 + n]) == 1)) {
    atomicStore(&S_[27456 + n], (-1));
    atomicStore(&S_[28428 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule5_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[28212 + n], 0);
  atomicStore(&S_[28320 + n], 0);
}

@compute @workgroup_size(64) fn rule5_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[27456 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[28320 + k], (atomicLoad(&S_[28104 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule5_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[27456 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[28320 + k]) == (atomicLoad(&S_[28104 + n]) + 1))) {
      atomicMax(&S_[28212 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule5_moved(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  if ((atomicLoad(&S_[29204 + s]) == 1)) {
    atomicStore(&S_[29202 + s], 1024);
    var reach: i32 = 1;
    for (var d: i32 = 0; d < WAYS; d++) {
      for (var i: i32 = 0; i < 3; i++) {
        reach = max(reach, max(C[2628 + ((d * 3) + i)], (0 - C[2628 + ((d * 3) + i)])));
      }
    }
    for (var i: i32 = 0; i < 3; i++) {
      atomicStore(&S_[29198 + ((s * 3) + i)], max((0 - (1024 * reach)), min((1024 * reach), atomicLoad(&S_[29198 + ((s * 3) + i)]))));
    }
  }
  if (((atomicLoad(&S_[29203 + s]) > 0) && (atomicLoad(&S_[29204 + s]) == 0))) {
    atomicStore(&S_[29201 + s], atomicLoad(&S_[29203 + s]));
    var h: i32 = C[0 + (((atomicLoad(&S_[29206 + s]) * W) + atomicLoad(&S_[29203 + s])) - 1)];
    if ((h >= 0)) {
      atomicStore(&S_[29206 + s], (h / W));
    }
    for (var i: i32 = 0; i < 3; i++) {
      atomicSub(&S_[29198 + ((s * 3) + i)], (1024 * C[2628 + (((atomicLoad(&S_[29203 + s]) - 1) * 3) + i)]));
    }
  }
}
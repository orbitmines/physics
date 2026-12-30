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
//       a.behind.leaving.grow if !(a.behind.active)
//       b.behind.leaving.grow if !(b.behind.active)
//       a.vertex.fold(b.vertex)
//     }
//   }
//
//   rule /c "Movement" | σ (x: Ray{active}) => x.hand(x.bounced == 1 ? x.behind.steps : x.steps)
//
//   rule /t "Refraction" | ν (x: Vertex) => x.trade
//
//   rule /M.2 "Creation" | ν (x: Vertex) => x.unfold if x.lights_around
//
//   rule /S.1 "Emission" (x: 1 Boundary{emits & vertex.source.spare}) => {
//     s := x.vertex.source
//     out := x.ray
//     if out != None {
//       unless out.active {
//         out.activate
//         out.polarity = s.choose("polarity")(x.ray.exit)
//       }
//       s.momentum = s.momentum - x.ray.along
//     }
//   }
//
//   rule /S.v "Transport" (x: Source{moves}) => x.move
// }
//
//
// One thread each of what a kernel is over, in this order every tick: begin rule0 rule0_there rule0_done rule0_coin rule0_pick rule0_take rule0_fold rule0_clear rule0_offered rule0_held rule0_newest rule0_last rule1 rule1_there rule1_land rule1_xland rule1_xback rule1_xdrop rule1_xclear rule2 rule3 rule3_done rule3_lose rule3_return rule3_held rule3_newest rule3_last rule3_there rule4 rule4_done rule5 rule5_room rule5_claim rule5_ahead rule5_side rule5_claim2 rule5_ahead2 rule5_step rule5_land rule5_lose rule5_return rule5_held rule5_newest rule5_last rule5_moved rule5_turned
// S_ holds 28026 numbers and C 2690: active S+0, polarity S+1296, bounced S+2592, trade_of S+3888, folds S+5184, came S+6480, struck S+7776, arriving S+9072, took S+10368, gave S+11664, offer S+12960, x_n S+14256, x_polarity S+15552, arriving_polarity S+16848, put_polarity S+18144, wrote_polarity S+19440, arriving_bounced S+20736, put_bounced S+22032, wrote_bounced S+23328, flip_polarity S+24624, there S+24636, source S+24744, into S+24852, density S+24960, met S+25068, made S+25176, made_at S+25284, grew_n S+25392, folded_at S+25500, last S+25608, newest S+25716, returning S+25824, lose S+25932, best S+26040, pick S+26148, landing S+26256, landing2 S+26364, body_next S+26472, body_next_new S+26580, dropped S+26688, momentum S+27984, hold_p S+27987, was_p S+27990, owed_p S+27993, room_s S+27996, advance S+27998, turn_p S+28001, moved S+28004, stand S+28005, going S+28006, blocked S+28007, against S+28008, swing S+28009, on S+28010, body_head S+28011, body_size S+28012, gate S+28013, across C+0, opposite C+1296, unit C+2592, offset C+2628, bright C+2664, mass C+2676, weighs S+28025, moves C+2677, choose_polarity C+2678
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
  atomicStore(&S_[28010 + s], 1);
}

@compute @workgroup_size(64) fn rule0(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  var o: i32 = C[0 + r];
  if ((o > r)) {
    if (((atomicLoad(&S_[24636 + (r / W)]) == 1) && (atomicLoad(&S_[24636 + (o / W)]) == 1))) {
      var flip: i32 = (rnd(31, r) % 2);
      var a: i32 = select(o, r, (flip == 0));
      var b: i32 = select(r, o, (flip == 0));
      if (((atomicLoad(&S_[0 + a]) > 0) && (atomicLoad(&S_[0 + b]) > 0))) {
        if ((atomicLoad(&S_[1296 + a]) == atomicLoad(&S_[1296 + b]))) {
          atomicAdd(&S_[22032 + a], 1);
          atomicAdd(&S_[23328 + a], 1);
          atomicAdd(&S_[22032 + b], 1);
          atomicAdd(&S_[23328 + b], 1);
          var v0: i32 = C[0 + a];
          if ((v0 >= 0)) {
            var v1: i32 = (v0 / W);
            if ((atomicLoad(&S_[24636 + v1]) != 1)) {
              atomicStore(&S_[24636 + v1], 2);
            } else {
              atomicAdd(&S_[25392 + v1], 1);
              var v2: i32 = v1;
              for (var i: i32 = 0; i < 64; i++) {
                if ((v2 >= 0)) {
                  atomicAdd(&S_[24960 + v2], 1);
                  v2 = atomicLoad(&S_[24852 + v2]);
                }
              }
            }
          }
        } else {
          atomicAdd(&S_[10368 + a], 1);
          atomicAdd(&S_[10368 + b], 1);
          var v3: i32 = C[1296 + a];
          if (!(atomicLoad(&S_[0 + v3]) > 0)) {
            var v4: i32 = C[1296 + a];
            var v5: i32 = C[0 + v4];
            if ((v5 >= 0)) {
              var v6: i32 = (v5 / W);
              if ((atomicLoad(&S_[24636 + v6]) != 1)) {
                atomicStore(&S_[24636 + v6], 2);
              } else {
                atomicAdd(&S_[25392 + v6], 1);
                var v7: i32 = v6;
                for (var i: i32 = 0; i < 64; i++) {
                  if ((v7 >= 0)) {
                    atomicAdd(&S_[24960 + v7], 1);
                    v7 = atomicLoad(&S_[24852 + v7]);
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
              if ((atomicLoad(&S_[24636 + v11]) != 1)) {
                atomicStore(&S_[24636 + v11], 2);
              } else {
                atomicAdd(&S_[25392 + v11], 1);
                var v12: i32 = v11;
                for (var i: i32 = 0; i < 64; i++) {
                  if ((v12 >= 0)) {
                    atomicAdd(&S_[24960 + v12], 1);
                    v12 = atomicLoad(&S_[24852 + v12]);
                  }
                }
              }
            }
          }
          var v13: i32 = (a / W);
          var v14: i32 = (b / W);
          atomicAdd(&S_[5184 + a], 1);
          atomicStore(&S_[7776 + a], (U.tick + 1));
          atomicAdd(&S_[25068 + v13], 1);
          atomicAdd(&S_[25068 + v14], 1);
          if (((atomicLoad(&S_[24852 + v13]) < 0) && (atomicLoad(&S_[24852 + v14]) < 0))) {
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
  if ((atomicLoad(&S_[24636 + n]) == 2)) {
    atomicStore(&S_[24636 + n], 1);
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
  if ((atomicLoad(&S_[19440 + r]) > 0)) {
    atomicStore(&S_[1296 + r], max((-1), min(1, atomicLoad(&S_[18144 + r]))));
    atomicStore(&S_[18144 + r], 0);
    atomicStore(&S_[19440 + r], 0);
  }
  if ((atomicLoad(&S_[23328 + r]) > 0)) {
    atomicStore(&S_[2592 + r], max(0, min(1, atomicLoad(&S_[22032 + r]))));
    atomicStore(&S_[22032 + r], 0);
    atomicStore(&S_[23328 + r], 0);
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
  if ((atomicLoad(&S_[12960 + r]) > 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((u != v)) {
      atomicMax(&S_[26040 + u], atomicLoad(&S_[12960 + r]));
      atomicMax(&S_[26040 + v], atomicLoad(&S_[12960 + r]));
    }
  }
}

@compute @workgroup_size(64) fn rule0_pick(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[12960 + r]) > 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((atomicLoad(&S_[26040 + u]) == atomicLoad(&S_[12960 + r]))) {
      atomicMax(&S_[26148 + u], (r + 1));
    }
    if ((atomicLoad(&S_[26040 + v]) == atomicLoad(&S_[12960 + r]))) {
      atomicMax(&S_[26148 + v], (r + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule0_take(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var r: i32 = (atomicLoad(&S_[26148 + n]) - 1);
  if ((r >= 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((((n == u) && (atomicLoad(&S_[26148 + v]) == (r + 1))) && (u != v))) {
      var body: i32 = atomicLoad(&S_[24744 + v]);
      var free: i32 = 1;
      if ((body >= 0)) {
        free = 0;
        if ((atomicLoad(&S_[24744 + u]) != body)) {
          var dd: i32 = (r - ((r / W) * W));
          atomicSub(&S_[27984 + (body * 3)], C[2628 + (dd * 3)]);
          atomicSub(&S_[27984 + ((body * 3) + 1)], C[2628 + ((dd * 3) + 1)]);
          atomicSub(&S_[27984 + ((body * 3) + 2)], C[2628 + ((dd * 3) + 2)]);
        }
      }
      if ((free == 1)) {
        atomicStore(&S_[26256 + n], (v + 1));
      }
    }
  }
}

@compute @workgroup_size(64) fn rule0_fold(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var v: i32 = (atomicLoad(&S_[26256 + n]) - 1);
  if ((v >= 0)) {
    atomicStore(&S_[24852 + v], n);
    atomicStore(&S_[25500 + v], U.tick);
    atomicAdd(&S_[24960 + n], atomicLoad(&S_[24960 + v]));
    if ((atomicLoad(&S_[24744 + v]) >= 0)) {
      atomicStore(&S_[24744 + n], atomicLoad(&S_[24744 + v]));
      atomicStore(&S_[24744 + v], (-1));
    }
  }
}

@compute @workgroup_size(64) fn rule0_clear(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[26040 + n], 0);
  atomicStore(&S_[26148 + n], 0);
  atomicStore(&S_[26256 + n], 0);
}

@compute @workgroup_size(64) fn rule0_offered(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[12960 + r], 0);
}

@compute @workgroup_size(64) fn rule0_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[25608 + n], 0);
  atomicStore(&S_[25716 + n], 0);
}

@compute @workgroup_size(64) fn rule0_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[24852 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[25716 + k], (atomicLoad(&S_[25500 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule0_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[24852 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[25716 + k]) == (atomicLoad(&S_[25500 + n]) + 1))) {
      atomicMax(&S_[25608 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule1(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[24636 + (r / W)]) == 1)) {
    if ((atomicLoad(&S_[0 + r]) > 0)) {
      var v0: i32 = select(0, 1, (atomicLoad(&S_[2592 + r]) == 1));
      var v1: i32 = C[1296 + r];
      var v2: i32 = C[0 + v1];
      var v3: i32 = select((-1), C[1296 + max(v2, 0)], (v2 >= 0));
      var v4: i32 = C[0 + r];
      var v5: i32 = select((-1), C[1296 + max(v4, 0)], (v4 >= 0));
      var v6: i32 = select(v5, v3, (v0 == 1));
      if ((v6 >= 0)) {
        atomicAdd(&S_[9072 + v6], atomicLoad(&S_[0 + r]));
        atomicMax(&S_[6480 + v6], (r + 1));
        atomicAdd(&S_[16848 + v6], atomicLoad(&S_[1296 + r]));
        var v7: i32 = (v6 / W);
        if ((atomicLoad(&S_[24636 + v7]) != 1)) {
          atomicStore(&S_[24636 + v7], 2);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule1_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[24636 + n]) == 2)) {
    atomicStore(&S_[24636 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule1_land(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[0 + r], min(atomicLoad(&S_[9072 + r]), 1));
  var an_: i32 = atomicLoad(&S_[9072 + r]);
  var ap_: i32 = atomicLoad(&S_[16848 + r]);
  var aq_: i32 = 0;
  atomicStore(&S_[1296 + r], select(0, max((-1), min(1, atomicLoad(&S_[16848 + r]))), (atomicLoad(&S_[0 + r]) > 0)));
  atomicStore(&S_[15552 + r], select(0, (atomicLoad(&S_[16848 + r]) - atomicLoad(&S_[1296 + r])), (atomicLoad(&S_[0 + r]) > 0)));
  atomicStore(&S_[16848 + r], 0);
  if ((atomicLoad(&S_[1296 + r]) == 0)) {
    atomicStore(&S_[0 + r], 0);
  }
  atomicStore(&S_[2592 + r], 0);
  atomicStore(&S_[14256 + r], select((0 - atomicLoad(&S_[15552 + r])), atomicLoad(&S_[15552 + r]), (atomicLoad(&S_[15552 + r]) > 0)));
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
      atomicStore(&S_[15552 + r], 0);
      atomicStore(&S_[14256 + r], 0);
    } else {
      atomicStore(&S_[0 + r], 1);
      atomicStore(&S_[1296 + r], select(select(select((-1), 1, ((rnd(4091, r) % 2) == 0)), (-1), (ap_ < 0)), 1, (ap_ > 0)));
      atomicStore(&S_[15552 + r], (ap_ - atomicLoad(&S_[1296 + r])));
      atomicStore(&S_[14256 + r], (m_ - 1));
    }
  }
  atomicStore(&S_[9072 + r], 0);
}

@compute @workgroup_size(64) fn rule1_xland(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  for (var d: i32 = 0; d < W; d++) {
    var o: i32 = ((n * W) + d);
    if ((atomicLoad(&S_[14256 + o]) > 0)) {
      var pr_: i32 = atomicLoad(&S_[15552 + o]);
      var left_: i32 = atomicLoad(&S_[14256 + o]);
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
            left_ = (left_ - 1);
          }
        }
      }
      atomicStore(&S_[14256 + o], left_);
      atomicStore(&S_[15552 + o], pr_);
    }
  }
}

@compute @workgroup_size(64) fn rule1_xback(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  var xb_: i32 = C[0 + r];
  if ((xb_ >= 0)) {
    var o: i32 = C[1296 + xb_];
    if (((atomicLoad(&S_[14256 + o]) > 0) && (atomicLoad(&S_[0 + r]) == 0))) {
      atomicStore(&S_[0 + r], 1);
      atomicStore(&S_[1296 + r], select(1, (-1), (atomicLoad(&S_[15552 + o]) < 0)));
      atomicSub(&S_[15552 + o], atomicLoad(&S_[1296 + r]));
      atomicSub(&S_[14256 + o], 1);
    }
  }
}

@compute @workgroup_size(64) fn rule1_xdrop(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[14256 + r]) > 0)) {
    atomicAdd(&S_[26688 + r], atomicLoad(&S_[14256 + r]));
  }
}

@compute @workgroup_size(64) fn rule1_xclear(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[14256 + r], 0);
  atomicStore(&S_[15552 + r], 0);
}

@compute @workgroup_size(64) fn rule2(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[24636 + n]) == 1)) {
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
      var a: i32 = ((n * W) + atomicLoad(&S_[3888 + (k * 4)]));
      var b: i32 = ((n * W) + atomicLoad(&S_[3888 + ((k * 4) + 1)]));
      var e: i32 = ((n * W) + atomicLoad(&S_[3888 + ((k * 4) + 2)]));
      var f: i32 = ((n * W) + atomicLoad(&S_[3888 + ((k * 4) + 3)]));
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
          }
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if (((atomicLoad(&S_[24636 + n]) == 1) && (1 == 1))) {
    var ok: i32 = 1;
    var any: i32 = 0;
    for (var d: i32 = 0; d < W; d++) {
      var r: i32 = ((n * W) + d);
      var b: i32 = C[1296 + r];
      if (((atomicLoad(&S_[0 + r]) == 0) && (atomicLoad(&S_[0 + b]) == 0))) {
        any = 1;
        var q: i32 = C[0 + r];
        if (((q >= 0) && (atomicLoad(&S_[24636 + (q / W)]) == 1))) {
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
          if (((q >= 0) && (atomicLoad(&S_[24636 + (q / W)]) == 1))) {
            atomicAdd(&S_[11664 + C[1296 + q]], 1);
            atomicAdd(&S_[18144 + C[1296 + q]], (select((-1), 1, ((rnd(78, min(r, b)) % 2) == 0)) * select((-1), 1, (r < b))));
          }
        }
      }
      if ((0 == 0)) {
        for (var v0: i32 = 0; v0 < W; v0++) {
          var v1: i32 = ((n * W) + v0);
          atomicStore(&S_[5184 + v1], 0);
        }
        var v2: i32 = select(n, (atomicLoad(&S_[25608 + n]) - 1), (atomicLoad(&S_[24852 + n]) < 0));
        if ((v2 >= 0)) {
          atomicStore(&S_[25824 + v2], 1);
        } else {
          var v3: i32 = (-1);
          for (var v4: i32 = 0; v4 < W; v4++) {
            var v5: i32 = ((n * W) + v4);
            var v6: i32 = C[0 + v5];
            if (((v3 < 0) && (v6 >= 0))) {
              var v7: i32 = (v6 / W);
              if ((atomicLoad(&S_[24636 + v7]) != 1)) {
                v3 = v7;
              }
            }
          }
          if ((v3 >= 0)) {
            atomicStore(&S_[24636 + v3], 2);
          } else {
            atomicAdd(&S_[24960 + n], 1);
          }
        }
        atomicAdd(&S_[25176 + n], 1);
        atomicStore(&S_[25284 + n], (U.tick + 1));
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[11664 + r]) > 0)) {
    atomicStore(&S_[0 + r], 1);
    atomicStore(&S_[11664 + r], 0);
    atomicStore(&S_[2592 + r], 0);
    atomicStore(&S_[1296 + r], select(select(select((-1), 1, ((rnd(79, r) % 2) == 0)), (-1), (atomicLoad(&S_[18144 + r]) < 0)), 1, (atomicLoad(&S_[18144 + r]) > 0)));
    atomicStore(&S_[18144 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule3_lose(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[25824 + n]) == 1)) {
    var k: i32 = atomicLoad(&S_[24852 + n]);
    var on: i32 = select(0, 1, (k >= 0));
    for (var i: i32 = 0; i < 64; i++) {
      if ((on == 1)) {
        atomicAdd(&S_[25932 + k], atomicLoad(&S_[24960 + n]));
        if (((atomicLoad(&S_[25824 + k]) == 1) || (atomicLoad(&S_[24852 + k]) < 0))) {
          on = 0;
        } else {
          k = atomicLoad(&S_[24852 + k]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3_return(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicSub(&S_[24960 + n], atomicLoad(&S_[25932 + n]));
  atomicStore(&S_[25932 + n], 0);
  if ((atomicLoad(&S_[25824 + n]) == 1)) {
    atomicStore(&S_[24852 + n], (-1));
    atomicStore(&S_[25824 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule3_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[25608 + n], 0);
  atomicStore(&S_[25716 + n], 0);
}

@compute @workgroup_size(64) fn rule3_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[24852 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[25716 + k], (atomicLoad(&S_[25500 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule3_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[24852 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[25716 + k]) == (atomicLoad(&S_[25500 + n]) + 1))) {
      atomicMax(&S_[25608 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule3_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[24636 + n]) == 2)) {
    atomicStore(&S_[24636 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule4(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[24636 + (r / W)]) == 1)) {
    var v0: i32 = (r / W);
    var v1: i32 = atomicLoad(&S_[24744 + v0]);
    var v2: i32 = 0;
    if ((v1 >= 0)) {
      if ((((atomicLoad(&S_[28010 + v1]) > 0) && (atomicLoad(&S_[28013 + (((v1 * W) + r) - (v0 * W))]) > 0)) && (rnd(80, r) < C[2664 + (((v1 * W) + r) - (v0 * W))]))) {
        v2 = 1;
      }
    }
    var v3: i32 = (r / W);
    var v4: i32 = atomicLoad(&S_[24744 + v3]);
    if (((v2 == 1) && ((rnd(81, atomicLoad(&S_[28011 + max(v4, 0)])) / 2097152) < atomicLoad(&S_[28005 + v4])))) {
      var v5: i32 = (r / W);
      var v6: i32 = atomicLoad(&S_[24744 + v5]);
      if ((r >= 0)) {
        if (!(atomicLoad(&S_[0 + r]) > 0)) {
          atomicAdd(&S_[11664 + r], 1);
          var v7: i32 = select(0, (C[2678 + ((max(v6, 0) * W) + (r - ((r / W) * W)))] * (1 - (2 * atomicLoad(&S_[24624 + ((max(v6, 0) * W) + (r - ((r / W) * W)))])))), (v6 >= 0));
          atomicAdd(&S_[18144 + r], v7);
          atomicAdd(&S_[19440 + r], 1);
        }
        var v8: i32 = (r - ((r / W) * W));
        if ((v6 >= 0)) {
          atomicSub(&S_[27984 + ((v6 * 3) + 0)], C[2628 + ((v8 * 3) + 0)]);
          atomicSub(&S_[27990 + ((v6 * 3) + 0)], C[2628 + ((v8 * 3) + 0)]);
          atomicSub(&S_[27984 + ((v6 * 3) + 1)], C[2628 + ((v8 * 3) + 1)]);
          atomicSub(&S_[27990 + ((v6 * 3) + 1)], C[2628 + ((v8 * 3) + 1)]);
          atomicSub(&S_[27984 + ((v6 * 3) + 2)], C[2628 + ((v8 * 3) + 2)]);
          atomicSub(&S_[27990 + ((v6 * 3) + 2)], C[2628 + ((v8 * 3) + 2)]);
        }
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
  if ((atomicLoad(&S_[19440 + r]) > 0)) {
    atomicStore(&S_[1296 + r], max((-1), min(1, atomicLoad(&S_[18144 + r]))));
    atomicStore(&S_[18144 + r], 0);
    atomicStore(&S_[19440 + r], 0);
  }
  if ((atomicLoad(&S_[23328 + r]) > 0)) {
    atomicStore(&S_[2592 + r], max(0, min(1, atomicLoad(&S_[22032 + r]))));
    atomicStore(&S_[22032 + r], 0);
    atomicStore(&S_[23328 + r], 0);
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
  atomicStore(&S_[28004 + s], 0);
  atomicStore(&S_[28006 + s], 0);
  atomicStore(&S_[28007 + s], 0);
  atomicStore(&S_[28008 + s], 0);
  atomicStore(&S_[28009 + s], 0);
  var k: i32 = atomicLoad(&S_[28011 + s]);
  var seen: i32 = 0;
  var fired: i32 = 0;
  var grew: i32 = 0;
  for (var i: i32 = 0; i < atomicLoad(&S_[28012 + s]); i++) {
    if ((k >= 0)) {
      for (var d: i32 = 0; d < W; d++) {
        var o: i32 = C[0 + ((k * W) + d)];
        if ((o >= 0)) {
          var q: i32 = (o / W);
          if ((atomicLoad(&S_[24744 + q]) != s)) {
            seen = (seen + 1);
            if ((atomicLoad(&S_[25284 + q]) == (U.tick + 1))) {
              fired = (fired + 1);
            }
            grew = (grew + atomicLoad(&S_[25392 + q]));
          }
        }
      }
      k = atomicLoad(&S_[26472 + k]);
    }
  }
  atomicStore(&S_[27996 + (s * 2)], ((atomicLoad(&S_[27996 + (s * 2)]) - (atomicLoad(&S_[27996 + (s * 2)]) / 256)) + ((fired * 4096) / max(1, seen))));
  atomicStore(&S_[27996 + ((s * 2) + 1)], ((atomicLoad(&S_[27996 + ((s * 2) + 1)]) - (atomicLoad(&S_[27996 + ((s * 2) + 1)]) / 256)) + ((grew * 4096) / max(1, seen))));
  var a0: i32 = (((atomicLoad(&S_[27996 + (s * 2)]) / 256) * (atomicLoad(&S_[27996 + ((s * 2) + 1)]) / 256)) / (4096 * 3));
  for (var i: i32 = 0; i < 3; i++) {
    var kick: i32 = (atomicLoad(&S_[27984 + ((s * 3) + i)]) - atomicLoad(&S_[27990 + ((s * 3) + i)]));
    atomicStore(&S_[27987 + ((s * 3) + i)], ((atomicLoad(&S_[27987 + ((s * 3) + i)]) - (atomicLoad(&S_[27987 + ((s * 3) + i)]) / 256)) + (max((-64), min(64, kick)) * 4096)));
  }
  var hx: i32 = max((-26000), min(26000, (atomicLoad(&S_[27987 + (s * 3)]) / 256)));
  var hy: i32 = max((-26000), min(26000, (atomicLoad(&S_[27987 + ((s * 3) + 1)]) / 256)));
  var hz: i32 = max((-26000), min(26000, (atomicLoad(&S_[27987 + ((s * 3) + 2)]) / 256)));
  var g: i32 = root((((hx * hx) + (hy * hy)) + (hz * hz)));
  var nu: i32 = 0;
  if (((g > 0) && (atomicLoad(&S_[28025 + s]) > 0))) {
    var t: i32 = ((a0 * 4096) / g);
    var wh: i32 = ((atomicLoad(&S_[28025 + s]) / 65536) * (65536 / 65536));
    var wl: i32 = (atomicLoad(&S_[28025 + s]) - ((atomicLoad(&S_[28025 + s]) / 65536) * 65536));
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
    var h: i32 = max((-26000), min(26000, (atomicLoad(&S_[27987 + ((s * 3) + i)]) / 256)));
    atomicStore(&S_[27993 + ((s * 3) + i)], ((atomicLoad(&S_[27993 + ((s * 3) + i)]) + ((nu / 4096) * h)) + (((nu - ((nu / 4096) * 4096)) * h) / 4096)));
    var whole: i32 = 0;
    if ((atomicLoad(&S_[27993 + ((s * 3) + i)]) >= 4096)) {
      whole = (atomicLoad(&S_[27993 + ((s * 3) + i)]) / 4096);
    }
    if ((atomicLoad(&S_[27993 + ((s * 3) + i)]) <= (-4096))) {
      whole = (0 - ((0 - atomicLoad(&S_[27993 + ((s * 3) + i)])) / 4096));
    }
    atomicAdd(&S_[27984 + ((s * 3) + i)], whole);
    atomicSub(&S_[27993 + ((s * 3) + i)], (whole * 4096));
    atomicStore(&S_[27990 + ((s * 3) + i)], atomicLoad(&S_[27984 + ((s * 3) + i)]));
  }
  if ((C[2677 + s] > 0)) {
    var px: i32 = (atomicLoad(&S_[27984 + (s * 3)]) * 65536);
    var py: i32 = (atomicLoad(&S_[27984 + ((s * 3) + 1)]) * 65536);
    var pz: i32 = (atomicLoad(&S_[27984 + ((s * 3) + 2)]) * 65536);
    var most: i32 = max(max(C[2676 + s], max(px, (0 - px))), max(max(py, (0 - py)), max(pz, (0 - pz))));
    var fine: i32 = max(1, (20000 / max(1, most)));
    var cut: i32 = max(1, (most / 20000));
    var m: i32 = ((C[2676 + s] * fine) / cut);
    px = ((px * fine) / cut);
    py = ((py * fine) / cut);
    pz = ((pz * fine) / cut);
    var size: i32 = max(1, root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))));
    atomicStore(&S_[28005 + s], ((m * 1024) / size));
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
    var ax: i32 = (atomicLoad(&S_[27998 + (s * 3)]) + ix);
    var ay: i32 = (atomicLoad(&S_[27998 + ((s * 3) + 1)]) + iy);
    var az: i32 = (atomicLoad(&S_[27998 + ((s * 3) + 2)]) + iz);
    atomicStore(&S_[27998 + (s * 3)], ax);
    atomicStore(&S_[27998 + ((s * 3) + 1)], ay);
    atomicStore(&S_[27998 + ((s * 3) + 2)], az);
    most = 0;
    var ties: i32 = 0;
    for (var d: i32 = 0; d < WAYS; d++) {
      var along: i32 = (((ax * C[2628 + (d * 3)]) + (ay * C[2628 + ((d * 3) + 1)])) + (az * C[2628 + ((d * 3) + 2)]));
      var stepsq: i32 = (1024 * (((C[2628 + (d * 3)] * C[2628 + (d * 3)]) + (C[2628 + ((d * 3) + 1)] * C[2628 + ((d * 3) + 1)])) + (C[2628 + ((d * 3) + 2)] * C[2628 + ((d * 3) + 2)])));
      var fit: i32 = ((2 * along) - stepsq);
      if (((along >= stepsq) && (fit > 0))) {
        if ((fit > most)) {
          most = fit;
          atomicStore(&S_[28006 + s], (d + 1));
          ties = 1;
        } else {
          if ((fit == most)) {
            ties = (ties + 1);
            if (((rnd(65521, ((atomicLoad(&S_[28011 + s]) * WAYS) + d)) % ties) == 0)) {
              atomicStore(&S_[28006 + s], (d + 1));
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
  atomicStore(&S_[25392 + n], 0);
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
      var s: i32 = atomicLoad(&S_[24744 + o]);
      if ((s >= 0)) {
        if ((atomicLoad(&S_[28006 + s]) > 0)) {
          var a: i32 = C[0 + (((o * W) + atomicLoad(&S_[28006 + s])) - 1)];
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
  atomicStore(&S_[26256 + n], best);
}

@compute @workgroup_size(64) fn rule5_ahead(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[24744 + n]);
  if ((s >= 0)) {
    if ((atomicLoad(&S_[28006 + s]) > 0)) {
      var q: i32 = C[0 + (((n * W) + atomicLoad(&S_[28006 + s])) - 1)];
      var free: i32 = 0;
      if ((q >= 0)) {
        var m: i32 = (q / W);
        if ((((atomicLoad(&S_[24744 + m]) < 0) || (atomicLoad(&S_[24744 + m]) == s)) && (atomicLoad(&S_[26256 + m]) == (s + 1)))) {
          free = 1;
        }
        if (((atomicLoad(&S_[24744 + m]) >= 0) && (atomicLoad(&S_[24744 + m]) != s))) {
          atomicMax(&S_[28008 + s], (atomicLoad(&S_[24744 + m]) + 1));
        }
        var nx: i32 = atomicLoad(&S_[26472 + n]);
        var nn: i32 = (-1);
        if ((nx >= 0)) {
          var q2: i32 = C[0 + (((nx * W) + atomicLoad(&S_[28006 + s])) - 1)];
          if ((q2 >= 0)) {
            nn = (q2 / W);
          }
        }
        if ((free == 1)) {
          atomicStore(&S_[26580 + m], nn);
        }
      }
      if ((free == 0)) {
        atomicStore(&S_[28007 + s], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_side(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  if ((((atomicLoad(&S_[28007 + s]) == 1) && (atomicLoad(&S_[28008 + s]) > 0)) && (atomicLoad(&S_[28006 + s]) > 0))) {
    var d: i32 = (atomicLoad(&S_[28006 + s]) - 1);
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
        var k: i32 = atomicLoad(&S_[28011 + s]);
        for (var i: i32 = 0; i < atomicLoad(&S_[28012 + s]); i++) {
          if ((k >= 0)) {
            var a: i32 = C[0 + ((k * W) + e)];
            if ((a < 0)) {
              open = 0;
            } else {
              if (((atomicLoad(&S_[24744 + (a / W)]) >= 0) && (atomicLoad(&S_[24744 + (a / W)]) != s))) {
                open = 0;
              }
            }
            k = atomicLoad(&S_[26472 + k]);
          }
        }
        if ((((near == 1) && (open == 1)) && (((tx != 0) || (ty != 0)) || (tz != 0)))) {
          var fit: i32 = (((atomicLoad(&S_[27998 + (s * 3)]) * C[2628 + (e * 3)]) + (atomicLoad(&S_[27998 + ((s * 3) + 1)]) * C[2628 + ((e * 3) + 1)])) + (atomicLoad(&S_[27998 + ((s * 3) + 2)]) * C[2628 + ((e * 3) + 2)]));
          if (((pick == 0) || (fit > best))) {
            best = fit;
            pick = (e + 1);
            ties = 1;
          } else {
            if ((fit == best)) {
              ties = (ties + 1);
              if (((rnd(65513, ((atomicLoad(&S_[28011 + s]) * WAYS) + e)) % ties) == 0)) {
                pick = (e + 1);
              }
            }
          }
        }
      }
    }
    if ((pick > 0)) {
      atomicStore(&S_[28009 + s], (d + 1));
      atomicStore(&S_[28006 + s], pick);
      atomicStore(&S_[28007 + s], 0);
    }
  }
}

@compute @workgroup_size(64) fn rule5_claim2(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var best: i32 = 0;
  var top: i32 = (-1);
  if ((atomicLoad(&S_[26256 + n]) == 0)) {
    for (var e: i32 = 0; e < W; e++) {
      var q: i32 = C[0 + ((n * W) + e)];
      if ((q >= 0)) {
        var o: i32 = (q / W);
        var s: i32 = atomicLoad(&S_[24744 + o]);
        if ((s >= 0)) {
          if ((atomicLoad(&S_[28009 + s]) > 0)) {
            var a: i32 = C[0 + (((o * W) + atomicLoad(&S_[28006 + s])) - 1)];
            if ((a >= 0)) {
              if ((((a / W) == n) && ((atomicLoad(&S_[24744 + n]) < 0) || (atomicLoad(&S_[24744 + n]) == s)))) {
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
  atomicStore(&S_[26364 + n], best);
}

@compute @workgroup_size(64) fn rule5_ahead2(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[24744 + n]);
  if ((s >= 0)) {
    if ((atomicLoad(&S_[28009 + s]) > 0)) {
      var q: i32 = C[0 + (((n * W) + atomicLoad(&S_[28006 + s])) - 1)];
      var free: i32 = 0;
      if ((q >= 0)) {
        var m: i32 = (q / W);
        if ((((atomicLoad(&S_[24744 + m]) < 0) || (atomicLoad(&S_[24744 + m]) == s)) && (atomicLoad(&S_[26364 + m]) == (s + 1)))) {
          free = 1;
        }
        var nx: i32 = atomicLoad(&S_[26472 + n]);
        var nn: i32 = (-1);
        if ((nx >= 0)) {
          var q2: i32 = C[0 + (((nx * W) + atomicLoad(&S_[28006 + s])) - 1)];
          if ((q2 >= 0)) {
            nn = (q2 / W);
          }
        }
        if ((free == 1)) {
          atomicStore(&S_[26580 + m], nn);
        }
      }
      if ((free == 0)) {
        atomicStore(&S_[28007 + s], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_step(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[24744 + n]);
  if ((s >= 0)) {
    if (((atomicLoad(&S_[28006 + s]) > 0) && (atomicLoad(&S_[28007 + s]) == 0))) {
      atomicStore(&S_[24744 + n], (-1));
    }
  }
}

@compute @workgroup_size(64) fn rule5_land(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = (atomicLoad(&S_[26256 + n]) - 1);
  if ((s >= 0)) {
    if (((atomicLoad(&S_[28007 + s]) == 0) && (atomicLoad(&S_[28009 + s]) == 0))) {
      atomicStore(&S_[24744 + n], s);
      atomicStore(&S_[24636 + n], 1);
      atomicStore(&S_[26472 + n], atomicLoad(&S_[26580 + n]));
      if ((atomicLoad(&S_[24852 + n]) >= 0)) {
        atomicStore(&S_[25824 + n], 1);
      }
    }
    atomicStore(&S_[26256 + n], 0);
  }
  var s2: i32 = (atomicLoad(&S_[26364 + n]) - 1);
  if ((s2 >= 0)) {
    if (((atomicLoad(&S_[28007 + s2]) == 0) && (atomicLoad(&S_[28009 + s2]) > 0))) {
      atomicStore(&S_[24744 + n], s2);
      atomicStore(&S_[24636 + n], 1);
      atomicStore(&S_[26472 + n], atomicLoad(&S_[26580 + n]));
      if ((atomicLoad(&S_[24852 + n]) >= 0)) {
        atomicStore(&S_[25824 + n], 1);
      }
    }
    atomicStore(&S_[26364 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule5_lose(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[25824 + n]) == 1)) {
    var k: i32 = atomicLoad(&S_[24852 + n]);
    var on: i32 = select(0, 1, (k >= 0));
    for (var i: i32 = 0; i < 64; i++) {
      if ((on == 1)) {
        atomicAdd(&S_[25932 + k], atomicLoad(&S_[24960 + n]));
        if (((atomicLoad(&S_[25824 + k]) == 1) || (atomicLoad(&S_[24852 + k]) < 0))) {
          on = 0;
        } else {
          k = atomicLoad(&S_[24852 + k]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_return(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicSub(&S_[24960 + n], atomicLoad(&S_[25932 + n]));
  atomicStore(&S_[25932 + n], 0);
  if ((atomicLoad(&S_[25824 + n]) == 1)) {
    atomicStore(&S_[24852 + n], (-1));
    atomicStore(&S_[25824 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule5_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[25608 + n], 0);
  atomicStore(&S_[25716 + n], 0);
}

@compute @workgroup_size(64) fn rule5_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[24852 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[25716 + k], (atomicLoad(&S_[25500 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule5_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[24852 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[25716 + k]) == (atomicLoad(&S_[25500 + n]) + 1))) {
      atomicMax(&S_[25608 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule5_moved(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  if ((atomicLoad(&S_[28007 + s]) == 1)) {
    atomicStore(&S_[28005 + s], 1024);
    var reach: i32 = 1;
    for (var d: i32 = 0; d < WAYS; d++) {
      for (var i: i32 = 0; i < 3; i++) {
        reach = max(reach, max(C[2628 + ((d * 3) + i)], (0 - C[2628 + ((d * 3) + i)])));
      }
    }
    for (var i: i32 = 0; i < 3; i++) {
      atomicStore(&S_[27998 + ((s * 3) + i)], max((0 - (1024 * reach)), min((1024 * reach), atomicLoad(&S_[27998 + ((s * 3) + i)]))));
    }
  }
  if (((atomicLoad(&S_[28006 + s]) > 0) && (atomicLoad(&S_[28007 + s]) == 0))) {
    atomicStore(&S_[28004 + s], atomicLoad(&S_[28006 + s]));
    var h: i32 = C[0 + (((atomicLoad(&S_[28011 + s]) * W) + atomicLoad(&S_[28006 + s])) - 1)];
    if ((h >= 0)) {
      atomicStore(&S_[28011 + s], (h / W));
    }
    for (var i: i32 = 0; i < 3; i++) {
      atomicSub(&S_[27998 + ((s * 3) + i)], (1024 * C[2628 + (((atomicLoad(&S_[28006 + s]) - 1) * 3) + i)]));
    }
    if ((atomicLoad(&S_[28009 + s]) > 0)) {
      var d: i32 = (atomicLoad(&S_[28009 + s]) - 1);
      var e: i32 = (atomicLoad(&S_[28006 + s]) - 1);
      var b: i32 = (atomicLoad(&S_[28008 + s]) - 1);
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
      var rx: i32 = (((atomicLoad(&S_[27984 + (s * 3)]) * fb) / 1024) - ((atomicLoad(&S_[27984 + (b * 3)]) * (1024 - fb)) / 1024));
      var ry: i32 = (((atomicLoad(&S_[27984 + ((s * 3) + 1)]) * fb) / 1024) - ((atomicLoad(&S_[27984 + ((b * 3) + 1)]) * (1024 - fb)) / 1024));
      var rz: i32 = (((atomicLoad(&S_[27984 + ((s * 3) + 2)]) * fb) / 1024) - ((atomicLoad(&S_[27984 + ((b * 3) + 2)]) * (1024 - fb)) / 1024));
      var ra: i32 = (((((rx * sx) + (ry * sy)) + (rz * sz)) * 1024) / sl);
      var rc: i32 = (((((rx * tx) + (ry * ty)) + (rz * tz)) * 1024) / tl);
      var rr: i32 = (2 * root((((ra * ra) / 4) + ((rc * rc) / 4))));
      var sg: i32 = select(1, (-1), (rc < 0));
      var dx: i32 = (((((0 - ra) * sx) * 1024) / sl) + (((((sg * rr) - rc) * tx) * 1024) / tl));
      var dy: i32 = (((((0 - ra) * sy) * 1024) / sl) + (((((sg * rr) - rc) * ty) * 1024) / tl));
      var dz: i32 = (((((0 - ra) * sz) * 1024) / sl) + (((((sg * rr) - rc) * tz) * 1024) / tl));
      atomicAdd(&S_[28001 + (s * 3)], dx);
      atomicAdd(&S_[28001 + ((s * 3) + 1)], dy);
      atomicAdd(&S_[28001 + ((s * 3) + 2)], dz);
      if ((C[2677 + b] > 0)) {
        atomicSub(&S_[28001 + (b * 3)], dx);
        atomicSub(&S_[28001 + ((b * 3) + 1)], dy);
        atomicSub(&S_[28001 + ((b * 3) + 2)], dz);
      }
      var av: i32 = (((atomicLoad(&S_[27998 + (s * 3)]) * sx) + (atomicLoad(&S_[27998 + ((s * 3) + 1)]) * sy)) + (atomicLoad(&S_[27998 + ((s * 3) + 2)]) * sz));
      atomicSub(&S_[27998 + (s * 3)], ((av * sx) / ss));
      atomicSub(&S_[27998 + ((s * 3) + 1)], ((av * sy) / ss));
      atomicSub(&S_[27998 + ((s * 3) + 2)], ((av * sz) / ss));
    }
  }
}

@compute @workgroup_size(64) fn rule5_turned(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  for (var i: i32 = 0; i < 3; i++) {
    atomicAdd(&S_[27984 + ((s * 3) + i)], atomicLoad(&S_[28001 + ((s * 3) + i)]));
    atomicAdd(&S_[27990 + ((s * 3) + i)], atomicLoad(&S_[28001 + ((s * 3) + i)]));
    atomicStore(&S_[28001 + ((s * 3) + i)], 0);
  }
}
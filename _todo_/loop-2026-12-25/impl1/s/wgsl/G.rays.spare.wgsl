const P: i32 = 512; const W: i32 = 24; const S: i32 = 2; const WAYS: i32 = 24; const FINE: i32 = 1;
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
  atomicStore(&S_[157244 + s], 1);
}

@compute @workgroup_size(64) fn rule0(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  var o: i32 = C[0 + r];
  if ((o > r)) {
    if (((atomicLoad(&S_[147456 + (r / W)]) == 1) && (atomicLoad(&S_[147456 + (o / W)]) == 1))) {
      var flip: i32 = (rnd(31, r) % 2);
      var a: i32 = select(o, r, (flip == 0));
      var b: i32 = select(r, o, (flip == 0));
      if (((atomicLoad(&S_[0 + a]) > 0) && (atomicLoad(&S_[0 + b]) > 0))) {
        atomicAdd(&S_[73728 + a], 1);
        atomicAdd(&S_[73728 + b], 1);
        var v0: i32 = C[12288 + a];
        if (!(atomicLoad(&S_[0 + v0]) > 0)) {
          var v1: i32 = C[12288 + a];
          var v2: i32 = C[0 + v1];
          if ((v2 >= 0)) {
            var v3: i32 = (v2 / W);
            if ((atomicLoad(&S_[147456 + v3]) != 1)) {
              atomicStore(&S_[147456 + v3], 2);
            } else {
              atomicAdd(&S_[151040 + v3], 1);
              var v4: i32 = v3;
              for (var i: i32 = 0; i < 64; i++) {
                if ((v4 >= 0)) {
                  atomicAdd(&S_[148992 + v4], 1);
                  v4 = atomicLoad(&S_[148480 + v4]);
                }
              }
            }
          }
        }
        var v5: i32 = C[12288 + b];
        if (!(atomicLoad(&S_[0 + v5]) > 0)) {
          var v6: i32 = C[12288 + b];
          var v7: i32 = C[0 + v6];
          if ((v7 >= 0)) {
            var v8: i32 = (v7 / W);
            if ((atomicLoad(&S_[147456 + v8]) != 1)) {
              atomicStore(&S_[147456 + v8], 2);
            } else {
              atomicAdd(&S_[151040 + v8], 1);
              var v9: i32 = v8;
              for (var i: i32 = 0; i < 64; i++) {
                if ((v9 >= 0)) {
                  atomicAdd(&S_[148992 + v9], 1);
                  v9 = atomicLoad(&S_[148480 + v9]);
                }
              }
            }
          }
        }
        var v10: i32 = (a / W);
        var v11: i32 = (b / W);
        atomicAdd(&S_[24576 + a], 1);
        atomicStore(&S_[49152 + a], (U.tick + 1));
        atomicAdd(&S_[149504 + v10], 1);
        atomicAdd(&S_[149504 + v11], 1);
        if (((atomicLoad(&S_[148480 + v10]) < 0) && (atomicLoad(&S_[148480 + v11]) < 0))) {
          atomicStore(&S_[98304 + a], (1 + rnd(30, r)));
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule0_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[147456 + n]) == 2)) {
    atomicStore(&S_[147456 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule0_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if (((atomicLoad(&S_[73728 + r]) > 0) || (atomicLoad(&S_[86016 + r]) > 0))) {
    atomicStore(&S_[0 + r], select(1, 0, (atomicLoad(&S_[73728 + r]) > 0)));
    atomicStore(&S_[73728 + r], 0);
    atomicStore(&S_[86016 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule0_coin(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[98304 + r]) > 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((u != v)) {
      atomicMax(&S_[154112 + u], atomicLoad(&S_[98304 + r]));
      atomicMax(&S_[154112 + v], atomicLoad(&S_[98304 + r]));
    }
  }
}

@compute @workgroup_size(64) fn rule0_pick(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[98304 + r]) > 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((atomicLoad(&S_[154112 + u]) == atomicLoad(&S_[98304 + r]))) {
      atomicMax(&S_[154624 + u], (r + 1));
    }
    if ((atomicLoad(&S_[154112 + v]) == atomicLoad(&S_[98304 + r]))) {
      atomicMax(&S_[154624 + v], (r + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule0_take(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var r: i32 = (atomicLoad(&S_[154624 + n]) - 1);
  if ((r >= 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((((n == u) && (atomicLoad(&S_[154624 + v]) == (r + 1))) && (u != v))) {
      var body: i32 = atomicLoad(&S_[147968 + v]);
      var free: i32 = 1;
      if ((body >= 0)) {
        free = 0;
      }
      var a0: i32 = r;
      var x0: i32 = (a0 / W);
      var y0: i32 = (C[0 + a0] / W);
      var s0: i32 = atomicLoad(&S_[147968 + x0]);
      if ((((s0 >= 0) && (atomicLoad(&S_[147968 + y0]) != s0)) && (atomicLoad(&S_[110592 + a0]) == (s0 + 1)))) {
        var e0: i32 = (a0 - (x0 * W));
        atomicAdd(&S_[157224 + (s0 * 3)], (C[24648 + (e0 * 3)] * 2048));
        atomicAdd(&S_[157224 + ((s0 * 3) + 1)], (C[24648 + ((e0 * 3) + 1)] * 2048));
        atomicAdd(&S_[157224 + ((s0 * 3) + 2)], (C[24648 + ((e0 * 3) + 2)] * 2048));
      }
      var a1: i32 = C[0 + r];
      var x1: i32 = (a1 / W);
      var y1: i32 = (C[0 + a1] / W);
      var s1: i32 = atomicLoad(&S_[147968 + x1]);
      if ((((s1 >= 0) && (atomicLoad(&S_[147968 + y1]) != s1)) && (atomicLoad(&S_[110592 + a1]) == (s1 + 1)))) {
        var e1: i32 = (a1 - (x1 * W));
        atomicAdd(&S_[157224 + (s1 * 3)], (C[24648 + (e1 * 3)] * 2048));
        atomicAdd(&S_[157224 + ((s1 * 3) + 1)], (C[24648 + ((e1 * 3) + 1)] * 2048));
        atomicAdd(&S_[157224 + ((s1 * 3) + 2)], (C[24648 + ((e1 * 3) + 2)] * 2048));
      }
      if ((free == 1)) {
        atomicStore(&S_[155136 + n], (v + 1));
      }
    }
  }
}

@compute @workgroup_size(64) fn rule0_pushed(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  for (var i: i32 = 0; i < 3; i++) {
    var whole: i32 = (atomicLoad(&S_[157224 + ((s * 3) + i)]) / 4096);
    atomicAdd(&S_[157184 + ((s * 3) + i)], whole);
    atomicSub(&S_[157224 + ((s * 3) + i)], (whole * 4096));
  }
}

@compute @workgroup_size(64) fn rule0_fold(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var v: i32 = (atomicLoad(&S_[155136 + n]) - 1);
  if ((v >= 0)) {
    atomicStore(&S_[148480 + v], n);
    atomicStore(&S_[151552 + v], U.tick);
    atomicAdd(&S_[148992 + n], atomicLoad(&S_[148992 + v]));
    if ((atomicLoad(&S_[147968 + v]) >= 0)) {
      atomicStore(&S_[147968 + n], atomicLoad(&S_[147968 + v]));
      atomicStore(&S_[147968 + v], (-1));
    }
  }
}

@compute @workgroup_size(64) fn rule0_clear(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[154112 + n], 0);
  atomicStore(&S_[154624 + n], 0);
  atomicStore(&S_[155136 + n], 0);
}

@compute @workgroup_size(64) fn rule0_offered(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[98304 + r], 0);
}

@compute @workgroup_size(64) fn rule0_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[152064 + n], 0);
  atomicStore(&S_[152576 + n], 0);
}

@compute @workgroup_size(64) fn rule0_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[148480 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[152576 + k], (atomicLoad(&S_[151552 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule0_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[148480 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[152576 + k]) == (atomicLoad(&S_[151552 + n]) + 1))) {
      atomicMax(&S_[152064 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule1(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[147456 + (r / W)]) == 1)) {
    if ((atomicLoad(&S_[0 + r]) > 0)) {
      var v0: i32 = C[0 + r];
      var v1: i32 = select((-1), C[12288 + max(v0, 0)], (v0 >= 0));
      if ((v1 >= 0)) {
        atomicAdd(&S_[61440 + v1], atomicLoad(&S_[0 + r]));
        atomicMax(&S_[36864 + v1], (r + 1));
        var v2: i32 = (v1 / W);
        if ((atomicLoad(&S_[147456 + v2]) != 1)) {
          atomicStore(&S_[147456 + v2], 2);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule1_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[147456 + n]) == 2)) {
    atomicStore(&S_[147456 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule1_land(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[0 + r], min(atomicLoad(&S_[61440 + r]), 1));
  atomicStore(&S_[61440 + r], 0);
}

@compute @workgroup_size(64) fn rule2(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[147456 + n]) == 1)) {
    var off: i32 = (rnd(60, n) % 531);
    var pick: i32 = (rnd(61, n) % 16);
    var st: i32 = 1;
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
    for (var j: i32 = 0; j < 531; j++) {
      var k: i32 = (((j * st) + off) % 531);
      if ((pick >= 8)) {
        k = ((531 - 1) - k);
      }
      if (((rnd(59, ((n * 531) + k)) % 2) == 0)) {
        var a: i32 = ((n * W) + atomicLoad(&S_[12288 + (k * 4)]));
        var b: i32 = ((n * W) + atomicLoad(&S_[12288 + ((k * 4) + 1)]));
        var e: i32 = ((n * W) + atomicLoad(&S_[12288 + ((k * 4) + 2)]));
        var f: i32 = ((n * W) + atomicLoad(&S_[12288 + ((k * 4) + 3)]));
        if (((((atomicLoad(&S_[0 + a]) > 0) && (atomicLoad(&S_[0 + b]) > 0)) && (atomicLoad(&S_[0 + e]) == 0)) && (atomicLoad(&S_[0 + f]) == 0))) {
          atomicStore(&S_[0 + a], 0);
          atomicStore(&S_[0 + b], 0);
          atomicStore(&S_[0 + e], 1);
          atomicStore(&S_[0 + f], 1);
        } else {
          if (((((atomicLoad(&S_[0 + a]) == 0) && (atomicLoad(&S_[0 + b]) == 0)) && (atomicLoad(&S_[0 + e]) > 0)) && (atomicLoad(&S_[0 + f]) > 0))) {
            atomicStore(&S_[0 + a], 1);
            atomicStore(&S_[0 + b], 1);
            atomicStore(&S_[0 + e], 0);
            atomicStore(&S_[0 + f], 0);
          }
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if (((atomicLoad(&S_[147456 + n]) == 1) && (1 == 1))) {
    var ok: i32 = 1;
    var any: i32 = 0;
    for (var d: i32 = 0; d < W; d++) {
      var r: i32 = ((n * W) + d);
      var b: i32 = C[12288 + r];
      if (((atomicLoad(&S_[0 + r]) == 0) && (atomicLoad(&S_[0 + b]) == 0))) {
        any = 1;
        var q: i32 = C[0 + r];
        if (((q >= 0) && (atomicLoad(&S_[147456 + (q / W)]) == 1))) {
          if ((atomicLoad(&S_[0 + C[12288 + q]]) > 0)) {
            ok = 0;
          }
        }
      }
    }
    if (((ok == 1) && (any == 1))) {
      for (var d: i32 = 0; d < W; d++) {
        var r: i32 = ((n * W) + d);
        var b: i32 = C[12288 + r];
        if (((atomicLoad(&S_[0 + r]) == 0) && (atomicLoad(&S_[0 + b]) == 0))) {
          var q: i32 = C[0 + r];
          if (((q >= 0) && (atomicLoad(&S_[147456 + (q / W)]) == 1))) {
            atomicAdd(&S_[86016 + C[12288 + q]], 1);
          }
        }
      }
      if ((0 == 0)) {
        for (var v0: i32 = 0; v0 < W; v0++) {
          var v1: i32 = ((n * W) + v0);
          atomicStore(&S_[24576 + v1], 0);
        }
        var v2: i32 = select(n, (atomicLoad(&S_[152064 + n]) - 1), (atomicLoad(&S_[148480 + n]) < 0));
        if ((v2 >= 0)) {
          atomicStore(&S_[153088 + v2], 1);
        } else {
          var v3: i32 = (-1);
          for (var v4: i32 = 0; v4 < W; v4++) {
            var v5: i32 = ((n * W) + v4);
            var v6: i32 = C[0 + v5];
            if (((v3 < 0) && (v6 >= 0))) {
              var v7: i32 = (v6 / W);
              if ((atomicLoad(&S_[147456 + v7]) != 1)) {
                v3 = v7;
              }
            }
          }
          if ((v3 >= 0)) {
            atomicStore(&S_[147456 + v3], 2);
          } else {
            atomicAdd(&S_[148992 + n], 1);
          }
        }
        atomicAdd(&S_[150016 + n], 1);
        atomicStore(&S_[150528 + n], (U.tick + 1));
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[86016 + r]) > 0)) {
    atomicStore(&S_[0 + r], 1);
    atomicStore(&S_[86016 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule3_lose(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[153088 + n]) == 1)) {
    var k: i32 = atomicLoad(&S_[148480 + n]);
    var on: i32 = select(0, 1, (k >= 0));
    for (var i: i32 = 0; i < 64; i++) {
      if ((on == 1)) {
        atomicAdd(&S_[153600 + k], atomicLoad(&S_[148992 + n]));
        if (((atomicLoad(&S_[153088 + k]) == 1) || (atomicLoad(&S_[148480 + k]) < 0))) {
          on = 0;
        } else {
          k = atomicLoad(&S_[148480 + k]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3_return(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicSub(&S_[148992 + n], atomicLoad(&S_[153600 + n]));
  atomicStore(&S_[153600 + n], 0);
  if ((atomicLoad(&S_[153088 + n]) == 1)) {
    atomicStore(&S_[148480 + n], (-1));
    atomicStore(&S_[153088 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule3_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[152064 + n], 0);
  atomicStore(&S_[152576 + n], 0);
}

@compute @workgroup_size(64) fn rule3_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[148480 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[152576 + k], (atomicLoad(&S_[151552 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule3_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[148480 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[152576 + k]) == (atomicLoad(&S_[151552 + n]) + 1))) {
      atomicMax(&S_[152064 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule3_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[147456 + n]) == 2)) {
    atomicStore(&S_[147456 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule4_aim(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  atomicStore(&S_[157238 + s], 0);
  if ((C[24772 + s] > 0)) {
    var nw: i32 = 0;
    var px: i32 = (atomicLoad(&S_[157184 + (s * 3)]) * 65536);
    var py: i32 = (atomicLoad(&S_[157184 + ((s * 3) + 1)]) * 65536);
    var pz: i32 = (atomicLoad(&S_[157184 + ((s * 3) + 2)]) * 65536);
    var most: i32 = max(max(C[24768 + s], max(px, (0 - px))), max(max(py, (0 - py)), max(pz, (0 - pz))));
    var fine: i32 = max(1, (20000 / max(1, most)));
    var cut: i32 = max(1, (most / 20000));
    var m: i32 = ((C[24768 + s] * fine) / cut);
    px = ((px * fine) / cut);
    py = ((py * fine) / cut);
    pz = ((pz * fine) / cut);
    var size: i32 = max(1, root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))));
    var ix: i32 = (((px * 1024) * FINE) / size);
    var iy: i32 = (((py * 1024) * FINE) / size);
    var iz: i32 = (((pz * 1024) * FINE) / size);
    if ((FINE > 1)) {
      var pace: i32 = (1024 * FINE);
      var closest: i32 = 0;
      for (var d: i32 = 0; d < WAYS; d++) {
        var toward: i32 = (((px * C[24648 + (d * 3)]) + (py * C[24648 + ((d * 3) + 1)])) + (pz * C[24648 + ((d * 3) + 2)]));
        var o2: i32 = (((C[24648 + (d * 3)] * C[24648 + (d * 3)]) + (C[24648 + ((d * 3) + 1)] * C[24648 + ((d * 3) + 1)])) + (C[24648 + ((d * 3) + 2)] * C[24648 + ((d * 3) + 2)]));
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
    var ax: i32 = (atomicLoad(&S_[157212 + (s * 3)]) + ix);
    var ay: i32 = (atomicLoad(&S_[157212 + ((s * 3) + 1)]) + iy);
    var az: i32 = (atomicLoad(&S_[157212 + ((s * 3) + 2)]) + iz);
    most = 0;
    var ties: i32 = 0;
    for (var d: i32 = 0; d < WAYS; d++) {
      var along: i32 = (((ax * C[24648 + (d * 3)]) + (ay * C[24648 + ((d * 3) + 1)])) + (az * C[24648 + ((d * 3) + 2)]));
      var stepsq: i32 = (1024 * (((C[24648 + (d * 3)] * C[24648 + (d * 3)]) + (C[24648 + ((d * 3) + 1)] * C[24648 + ((d * 3) + 1)])) + (C[24648 + ((d * 3) + 2)] * C[24648 + ((d * 3) + 2)])));
      var fit: i32 = ((2 * along) - stepsq);
      if (((along >= stepsq) && (fit > 0))) {
        if ((fit > most)) {
          most = fit;
          nw = (d + 1);
          ties = 1;
        } else {
          if ((fit == most)) {
            ties = (ties + 1);
            if (((rnd(65521, ((s * WAYS) + d)) % ties) == 0)) {
              nw = (d + 1);
            }
          }
        }
      }
    }
    atomicStore(&S_[157238 + s], nw);
  }
}

@compute @workgroup_size(64) fn rule4_own0(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[122880 + r], atomicLoad(&S_[110592 + r]));
  atomicStore(&S_[135168 + r], atomicLoad(&S_[0 + r]));
}

@compute @workgroup_size(64) fn rule4(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[147456 + (r / W)]) == 1)) {
    var v0: i32 = (r / W);
    var v1: i32 = atomicLoad(&S_[147968 + v0]);
    var v2: i32 = 0;
    if ((v1 >= 0)) {
      if ((((atomicLoad(&S_[157244 + v1]) > 0) && (atomicLoad(&S_[157250 + (((v1 * W) + r) - (v0 * W))]) > 0)) && (rnd(80, r) < C[24720 + (((v1 * W) + r) - (v0 * W))]))) {
        v2 = 1;
      }
    }
    var v3: i32 = (r / W);
    var v4: i32 = atomicLoad(&S_[147968 + v3]);
    var v7: i32 = (r - ((r / W) * W));
    var v5: i32 = 1;
    if ((v4 >= 0)) {
      var v6: i32 = atomicLoad(&S_[157238 + max(v4, 0)]);
      if ((v6 > 0)) {
        if ((((C[24648 + (v7 * 3)] == C[24648 + ((v6 - 1) * 3)]) && (C[24648 + ((v7 * 3) + 1)] == C[24648 + (((v6 - 1) * 3) + 1)])) && (C[24648 + ((v7 * 3) + 2)] == C[24648 + (((v6 - 1) * 3) + 2)]))) {
          v5 = 0;
        }
      }
    }
    if (((v2 == 1) && (v5 == 1))) {
      var v8: i32 = (r / W);
      var v9: i32 = atomicLoad(&S_[147968 + v8]);
      if ((r >= 0)) {
        if (!(atomicLoad(&S_[0 + r]) > 0)) {
          atomicAdd(&S_[86016 + r], 1);
        }
        var v10: i32 = (r - ((r / W) * W));
        if ((v9 >= 0)) {
          atomicSub(&S_[157184 + ((v9 * 3) + 0)], C[24648 + ((v10 * 3) + 0)]);
          atomicSub(&S_[157196 + ((v9 * 3) + 0)], C[24648 + ((v10 * 3) + 0)]);
          atomicSub(&S_[157184 + ((v9 * 3) + 1)], C[24648 + ((v10 * 3) + 1)]);
          atomicSub(&S_[157196 + ((v9 * 3) + 1)], C[24648 + ((v10 * 3) + 1)]);
          atomicSub(&S_[157184 + ((v9 * 3) + 2)], C[24648 + ((v10 * 3) + 2)]);
          atomicSub(&S_[157196 + ((v9 * 3) + 2)], C[24648 + ((v10 * 3) + 2)]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule4_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if (((atomicLoad(&S_[73728 + r]) > 0) || (atomicLoad(&S_[86016 + r]) > 0))) {
    atomicStore(&S_[0 + r], select(1, 0, (atomicLoad(&S_[73728 + r]) > 0)));
    atomicStore(&S_[73728 + r], 0);
    atomicStore(&S_[86016 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule4_own(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  var n: i32 = (r / W);
  var s: i32 = atomicLoad(&S_[147968 + n]);
  var v: i32 = 0;
  if (((s >= 0) && (atomicLoad(&S_[0 + r]) > 0))) {
    if ((atomicLoad(&S_[135168 + r]) == 0)) {
      v = (s + 1);
    } else {
      var b: i32 = C[0 + C[12288 + r]];
      if ((b >= 0)) {
        if (((atomicLoad(&S_[147968 + (b / W)]) == s) && (atomicLoad(&S_[122880 + b]) == (s + 1)))) {
          v = (s + 1);
        }
      }
    }
  }
  atomicStore(&S_[110592 + r], v);
}

@compute @workgroup_size(64) fn rule5(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  atomicStore(&S_[157230 + s], 0);
  atomicStore(&S_[157234 + s], 0);
  atomicStore(&S_[157236 + s], 0);
  atomicStore(&S_[157240 + s], 0);
  atomicStore(&S_[157242 + s], 0);
  var k: i32 = atomicLoad(&S_[157246 + s]);
  var seen: i32 = 0;
  var fired: i32 = 0;
  var grew: i32 = 0;
  for (var i: i32 = 0; i < atomicLoad(&S_[157248 + s]); i++) {
    if ((k >= 0)) {
      for (var d: i32 = 0; d < W; d++) {
        var o: i32 = C[0 + ((k * W) + d)];
        if ((o >= 0)) {
          var q: i32 = (o / W);
          if ((atomicLoad(&S_[147968 + q]) != s)) {
            seen = (seen + 1);
            if ((atomicLoad(&S_[150528 + q]) == (U.tick + 1))) {
              fired = (fired + 1);
            }
            grew = (grew + atomicLoad(&S_[151040 + q]));
          }
        }
      }
      k = atomicLoad(&S_[156160 + k]);
    }
  }
  atomicStore(&S_[157208 + (s * 2)], ((atomicLoad(&S_[157208 + (s * 2)]) - (atomicLoad(&S_[157208 + (s * 2)]) / 256)) + ((fired * 4096) / max(1, seen))));
  atomicStore(&S_[157208 + ((s * 2) + 1)], ((atomicLoad(&S_[157208 + ((s * 2) + 1)]) - (atomicLoad(&S_[157208 + ((s * 2) + 1)]) / 256)) + ((grew * 4096) / max(1, seen))));
  var a0: i32 = (((atomicLoad(&S_[157208 + (s * 2)]) / 256) * (atomicLoad(&S_[157208 + ((s * 2) + 1)]) / 256)) / (4096 * 3));
  for (var i: i32 = 0; i < 3; i++) {
    var kick: i32 = (atomicLoad(&S_[157184 + ((s * 3) + i)]) - atomicLoad(&S_[157196 + ((s * 3) + i)]));
    atomicStore(&S_[157190 + ((s * 3) + i)], ((atomicLoad(&S_[157190 + ((s * 3) + i)]) - (atomicLoad(&S_[157190 + ((s * 3) + i)]) / 256)) + (max((-64), min(64, kick)) * 4096)));
  }
  var hx: i32 = max((-26000), min(26000, (atomicLoad(&S_[157190 + (s * 3)]) / 256)));
  var hy: i32 = max((-26000), min(26000, (atomicLoad(&S_[157190 + ((s * 3) + 1)]) / 256)));
  var hz: i32 = max((-26000), min(26000, (atomicLoad(&S_[157190 + ((s * 3) + 2)]) / 256)));
  var g: i32 = root((((hx * hx) + (hy * hy)) + (hz * hz)));
  var nu: i32 = 0;
  if (((g > 0) && (C[24768 + s] > 0))) {
    var t: i32 = ((a0 * 4096) / g);
    var wh: i32 = ((C[24768 + s] / 65536) * (65536 / 65536));
    var wl: i32 = (C[24768 + s] - ((C[24768 + s] / 65536) * 65536));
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
    var h: i32 = max((-26000), min(26000, (atomicLoad(&S_[157190 + ((s * 3) + i)]) / 256)));
    atomicStore(&S_[157202 + ((s * 3) + i)], ((atomicLoad(&S_[157202 + ((s * 3) + i)]) + ((nu / 4096) * h)) + (((nu - ((nu / 4096) * 4096)) * h) / 4096)));
    var whole: i32 = 0;
    if ((atomicLoad(&S_[157202 + ((s * 3) + i)]) >= 4096)) {
      whole = (atomicLoad(&S_[157202 + ((s * 3) + i)]) / 4096);
    }
    if ((atomicLoad(&S_[157202 + ((s * 3) + i)]) <= (-4096))) {
      whole = (0 - ((0 - atomicLoad(&S_[157202 + ((s * 3) + i)])) / 4096));
    }
    atomicAdd(&S_[157184 + ((s * 3) + i)], whole);
    atomicSub(&S_[157202 + ((s * 3) + i)], (whole * 4096));
    atomicStore(&S_[157196 + ((s * 3) + i)], atomicLoad(&S_[157184 + ((s * 3) + i)]));
  }
  if ((C[24772 + s] > 0)) {
    var px: i32 = (atomicLoad(&S_[157184 + (s * 3)]) * 65536);
    var py: i32 = (atomicLoad(&S_[157184 + ((s * 3) + 1)]) * 65536);
    var pz: i32 = (atomicLoad(&S_[157184 + ((s * 3) + 2)]) * 65536);
    var most: i32 = max(max(C[24768 + s], max(px, (0 - px))), max(max(py, (0 - py)), max(pz, (0 - pz))));
    var fine: i32 = max(1, (20000 / max(1, most)));
    var cut: i32 = max(1, (most / 20000));
    var m: i32 = ((C[24768 + s] * fine) / cut);
    px = ((px * fine) / cut);
    py = ((py * fine) / cut);
    pz = ((pz * fine) / cut);
    var size: i32 = max(1, root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))));
    atomicStore(&S_[157232 + s], ((m * 1024) / size));
    var ix: i32 = (((px * 1024) * FINE) / size);
    var iy: i32 = (((py * 1024) * FINE) / size);
    var iz: i32 = (((pz * 1024) * FINE) / size);
    if ((FINE > 1)) {
      var pace: i32 = (1024 * FINE);
      var closest: i32 = 0;
      for (var d: i32 = 0; d < WAYS; d++) {
        var toward: i32 = (((px * C[24648 + (d * 3)]) + (py * C[24648 + ((d * 3) + 1)])) + (pz * C[24648 + ((d * 3) + 2)]));
        var o2: i32 = (((C[24648 + (d * 3)] * C[24648 + (d * 3)]) + (C[24648 + ((d * 3) + 1)] * C[24648 + ((d * 3) + 1)])) + (C[24648 + ((d * 3) + 2)] * C[24648 + ((d * 3) + 2)]));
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
    var ax: i32 = (atomicLoad(&S_[157212 + (s * 3)]) + ix);
    var ay: i32 = (atomicLoad(&S_[157212 + ((s * 3) + 1)]) + iy);
    var az: i32 = (atomicLoad(&S_[157212 + ((s * 3) + 2)]) + iz);
    atomicStore(&S_[157212 + (s * 3)], ax);
    atomicStore(&S_[157212 + ((s * 3) + 1)], ay);
    atomicStore(&S_[157212 + ((s * 3) + 2)], az);
    most = 0;
    var ties: i32 = 0;
    for (var d: i32 = 0; d < WAYS; d++) {
      var along: i32 = (((ax * C[24648 + (d * 3)]) + (ay * C[24648 + ((d * 3) + 1)])) + (az * C[24648 + ((d * 3) + 2)]));
      var stepsq: i32 = (1024 * (((C[24648 + (d * 3)] * C[24648 + (d * 3)]) + (C[24648 + ((d * 3) + 1)] * C[24648 + ((d * 3) + 1)])) + (C[24648 + ((d * 3) + 2)] * C[24648 + ((d * 3) + 2)])));
      var fit: i32 = ((2 * along) - stepsq);
      if (((along >= stepsq) && (fit > 0))) {
        if ((fit > most)) {
          most = fit;
          atomicStore(&S_[157234 + s], (d + 1));
          ties = 1;
        } else {
          if ((fit == most)) {
            ties = (ties + 1);
            if (((rnd(65521, ((s * WAYS) + d)) % ties) == 0)) {
              atomicStore(&S_[157234 + s], (d + 1));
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
  atomicStore(&S_[151040 + n], 0);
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
      var s: i32 = atomicLoad(&S_[147968 + o]);
      if ((s >= 0)) {
        if ((atomicLoad(&S_[157234 + s]) > 0)) {
          var a: i32 = C[0 + (((o * W) + atomicLoad(&S_[157234 + s])) - 1)];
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
  atomicStore(&S_[155136 + n], best);
}

@compute @workgroup_size(64) fn rule5_ahead(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[147968 + n]);
  if ((s >= 0)) {
    if ((atomicLoad(&S_[157234 + s]) > 0)) {
      var q: i32 = C[0 + (((n * W) + atomicLoad(&S_[157234 + s])) - 1)];
      var free: i32 = 0;
      if ((q >= 0)) {
        var m: i32 = (q / W);
        if ((((atomicLoad(&S_[147968 + m]) < 0) || (atomicLoad(&S_[147968 + m]) == s)) && (atomicLoad(&S_[155136 + m]) == (s + 1)))) {
          free = 1;
        }
        if (((atomicLoad(&S_[147968 + m]) >= 0) && (atomicLoad(&S_[147968 + m]) != s))) {
          atomicMax(&S_[157240 + s], (atomicLoad(&S_[147968 + m]) + 1));
        }
        var nx: i32 = atomicLoad(&S_[156160 + n]);
        var nn: i32 = (-1);
        if ((nx >= 0)) {
          var q2: i32 = C[0 + (((nx * W) + atomicLoad(&S_[157234 + s])) - 1)];
          if ((q2 >= 0)) {
            nn = (q2 / W);
          }
        }
        if ((free == 1)) {
          atomicStore(&S_[156672 + m], nn);
        }
      }
      if ((free == 0)) {
        atomicStore(&S_[157236 + s], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_side(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  if ((((atomicLoad(&S_[157236 + s]) == 1) && (atomicLoad(&S_[157240 + s]) > 0)) && (atomicLoad(&S_[157234 + s]) > 0))) {
    var d: i32 = (atomicLoad(&S_[157234 + s]) - 1);
    var best: i32 = 0;
    var pick: i32 = 0;
    var ties: i32 = 0;
    for (var e: i32 = 0; e < WAYS; e++) {
      var sx: i32 = (C[24648 + (e * 3)] - C[24648 + (d * 3)]);
      var sy: i32 = (C[24648 + ((e * 3) + 1)] - C[24648 + ((d * 3) + 1)]);
      var sz: i32 = (C[24648 + ((e * 3) + 2)] - C[24648 + ((d * 3) + 2)]);
      if ((((sx != 0) || (sy != 0)) || (sz != 0))) {
        var near: i32 = 0;
        for (var f: i32 = 0; f < WAYS; f++) {
          if ((((C[24648 + (f * 3)] == sx) && (C[24648 + ((f * 3) + 1)] == sy)) && (C[24648 + ((f * 3) + 2)] == sz))) {
            near = 1;
          }
        }
        var ss: i32 = (((sx * sx) + (sy * sy)) + (sz * sz));
        var es: i32 = (((C[24648 + (e * 3)] * sx) + (C[24648 + ((e * 3) + 1)] * sy)) + (C[24648 + ((e * 3) + 2)] * sz));
        var tx: i32 = ((C[24648 + (e * 3)] * ss) - (es * sx));
        var ty: i32 = ((C[24648 + ((e * 3) + 1)] * ss) - (es * sy));
        var tz: i32 = ((C[24648 + ((e * 3) + 2)] * ss) - (es * sz));
        var open: i32 = 1;
        var k: i32 = atomicLoad(&S_[157246 + s]);
        for (var i: i32 = 0; i < atomicLoad(&S_[157248 + s]); i++) {
          if ((k >= 0)) {
            var a: i32 = C[0 + ((k * W) + e)];
            if ((a < 0)) {
              open = 0;
            } else {
              if (((atomicLoad(&S_[147968 + (a / W)]) >= 0) && (atomicLoad(&S_[147968 + (a / W)]) != s))) {
                open = 0;
              }
            }
            k = atomicLoad(&S_[156160 + k]);
          }
        }
        if ((((near == 1) && (open == 1)) && (((tx != 0) || (ty != 0)) || (tz != 0)))) {
          var fit: i32 = (((atomicLoad(&S_[157212 + (s * 3)]) * C[24648 + (e * 3)]) + (atomicLoad(&S_[157212 + ((s * 3) + 1)]) * C[24648 + ((e * 3) + 1)])) + (atomicLoad(&S_[157212 + ((s * 3) + 2)]) * C[24648 + ((e * 3) + 2)]));
          if (((pick == 0) || (fit > best))) {
            best = fit;
            pick = (e + 1);
            ties = 1;
          } else {
            if ((fit == best)) {
              ties = (ties + 1);
              if (((rnd(65513, ((s * WAYS) + e)) % ties) == 0)) {
                pick = (e + 1);
              }
            }
          }
        }
      }
    }
    if ((pick > 0)) {
      atomicStore(&S_[157242 + s], (d + 1));
      atomicStore(&S_[157234 + s], pick);
      atomicStore(&S_[157236 + s], 0);
    }
  }
}

@compute @workgroup_size(64) fn rule5_claim2(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var best: i32 = 0;
  var top: i32 = (-1);
  if ((atomicLoad(&S_[155136 + n]) == 0)) {
    for (var e: i32 = 0; e < W; e++) {
      var q: i32 = C[0 + ((n * W) + e)];
      if ((q >= 0)) {
        var o: i32 = (q / W);
        var s: i32 = atomicLoad(&S_[147968 + o]);
        if ((s >= 0)) {
          if ((atomicLoad(&S_[157242 + s]) > 0)) {
            var a: i32 = C[0 + (((o * W) + atomicLoad(&S_[157234 + s])) - 1)];
            if ((a >= 0)) {
              if ((((a / W) == n) && ((atomicLoad(&S_[147968 + n]) < 0) || (atomicLoad(&S_[147968 + n]) == s)))) {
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
  atomicStore(&S_[155648 + n], best);
}

@compute @workgroup_size(64) fn rule5_ahead2(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[147968 + n]);
  if ((s >= 0)) {
    if ((atomicLoad(&S_[157242 + s]) > 0)) {
      var q: i32 = C[0 + (((n * W) + atomicLoad(&S_[157234 + s])) - 1)];
      var free: i32 = 0;
      if ((q >= 0)) {
        var m: i32 = (q / W);
        if ((((atomicLoad(&S_[147968 + m]) < 0) || (atomicLoad(&S_[147968 + m]) == s)) && (atomicLoad(&S_[155648 + m]) == (s + 1)))) {
          free = 1;
        }
        var nx: i32 = atomicLoad(&S_[156160 + n]);
        var nn: i32 = (-1);
        if ((nx >= 0)) {
          var q2: i32 = C[0 + (((nx * W) + atomicLoad(&S_[157234 + s])) - 1)];
          if ((q2 >= 0)) {
            nn = (q2 / W);
          }
        }
        if ((free == 1)) {
          atomicStore(&S_[156672 + m], nn);
        }
      }
      if ((free == 0)) {
        atomicStore(&S_[157236 + s], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_step(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[147968 + n]);
  if ((s >= 0)) {
    if (((atomicLoad(&S_[157234 + s]) > 0) && (atomicLoad(&S_[157236 + s]) == 0))) {
      atomicStore(&S_[147968 + n], (-1));
    }
  }
}

@compute @workgroup_size(64) fn rule5_land(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = (atomicLoad(&S_[155136 + n]) - 1);
  if ((s >= 0)) {
    if (((atomicLoad(&S_[157236 + s]) == 0) && (atomicLoad(&S_[157242 + s]) == 0))) {
      atomicStore(&S_[147968 + n], s);
      atomicStore(&S_[147456 + n], 1);
      atomicStore(&S_[156160 + n], atomicLoad(&S_[156672 + n]));
      if ((atomicLoad(&S_[148480 + n]) >= 0)) {
        atomicStore(&S_[153088 + n], 1);
      }
    }
    atomicStore(&S_[155136 + n], 0);
  }
  var s2: i32 = (atomicLoad(&S_[155648 + n]) - 1);
  if ((s2 >= 0)) {
    if (((atomicLoad(&S_[157236 + s2]) == 0) && (atomicLoad(&S_[157242 + s2]) > 0))) {
      atomicStore(&S_[147968 + n], s2);
      atomicStore(&S_[147456 + n], 1);
      atomicStore(&S_[156160 + n], atomicLoad(&S_[156672 + n]));
      if ((atomicLoad(&S_[148480 + n]) >= 0)) {
        atomicStore(&S_[153088 + n], 1);
      }
    }
    atomicStore(&S_[155648 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule5_lose(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[153088 + n]) == 1)) {
    var k: i32 = atomicLoad(&S_[148480 + n]);
    var on: i32 = select(0, 1, (k >= 0));
    for (var i: i32 = 0; i < 64; i++) {
      if ((on == 1)) {
        atomicAdd(&S_[153600 + k], atomicLoad(&S_[148992 + n]));
        if (((atomicLoad(&S_[153088 + k]) == 1) || (atomicLoad(&S_[148480 + k]) < 0))) {
          on = 0;
        } else {
          k = atomicLoad(&S_[148480 + k]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_return(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicSub(&S_[148992 + n], atomicLoad(&S_[153600 + n]));
  atomicStore(&S_[153600 + n], 0);
  if ((atomicLoad(&S_[153088 + n]) == 1)) {
    atomicStore(&S_[148480 + n], (-1));
    atomicStore(&S_[153088 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule5_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[152064 + n], 0);
  atomicStore(&S_[152576 + n], 0);
}

@compute @workgroup_size(64) fn rule5_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[148480 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[152576 + k], (atomicLoad(&S_[151552 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule5_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[148480 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[152576 + k]) == (atomicLoad(&S_[151552 + n]) + 1))) {
      atomicMax(&S_[152064 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule5_moved(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  if ((atomicLoad(&S_[157236 + s]) == 1)) {
    atomicStore(&S_[157232 + s], 1024);
    var reach: i32 = 1;
    for (var d: i32 = 0; d < WAYS; d++) {
      for (var i: i32 = 0; i < 3; i++) {
        reach = max(reach, max(C[24648 + ((d * 3) + i)], (0 - C[24648 + ((d * 3) + i)])));
      }
    }
    for (var i: i32 = 0; i < 3; i++) {
      atomicStore(&S_[157212 + ((s * 3) + i)], max((0 - (1024 * reach)), min((1024 * reach), atomicLoad(&S_[157212 + ((s * 3) + i)]))));
    }
  }
  if (((atomicLoad(&S_[157234 + s]) > 0) && (atomicLoad(&S_[157236 + s]) == 0))) {
    atomicStore(&S_[157230 + s], atomicLoad(&S_[157234 + s]));
    var h: i32 = C[0 + (((atomicLoad(&S_[157246 + s]) * W) + atomicLoad(&S_[157234 + s])) - 1)];
    if ((h >= 0)) {
      atomicStore(&S_[157246 + s], (h / W));
    }
    for (var i: i32 = 0; i < 3; i++) {
      atomicSub(&S_[157212 + ((s * 3) + i)], (1024 * C[24648 + (((atomicLoad(&S_[157234 + s]) - 1) * 3) + i)]));
    }
    if ((atomicLoad(&S_[157242 + s]) > 0)) {
      var d: i32 = (atomicLoad(&S_[157242 + s]) - 1);
      var e: i32 = (atomicLoad(&S_[157234 + s]) - 1);
      var b: i32 = (atomicLoad(&S_[157240 + s]) - 1);
      var sx: i32 = (C[24648 + (e * 3)] - C[24648 + (d * 3)]);
      var sy: i32 = (C[24648 + ((e * 3) + 1)] - C[24648 + ((d * 3) + 1)]);
      var sz: i32 = (C[24648 + ((e * 3) + 2)] - C[24648 + ((d * 3) + 2)]);
      var ss: i32 = (((sx * sx) + (sy * sy)) + (sz * sz));
      var es: i32 = (((C[24648 + (e * 3)] * sx) + (C[24648 + ((e * 3) + 1)] * sy)) + (C[24648 + ((e * 3) + 2)] * sz));
      var tx: i32 = ((C[24648 + (e * 3)] * ss) - (es * sx));
      var ty: i32 = ((C[24648 + ((e * 3) + 1)] * ss) - (es * sy));
      var tz: i32 = ((C[24648 + ((e * 3) + 2)] * ss) - (es * sz));
      var tt: i32 = (((tx * tx) + (ty * ty)) + (tz * tz));
      var sl: i32 = max(1, root((ss * 1048576)));
      var tl: i32 = max(1, root((tt * 1048576)));
      var fb: i32 = 1024;
      if ((C[24772 + b] > 0)) {
        var tot: i32 = (C[24768 + s] + C[24768 + b]);
        var k: i32 = (1 + (tot / 2000000));
        fb = select(512, (((C[24768 + b] / k) * 1024) / max(1, (tot / k))), (tot > 0));
      }
      var rx: i32 = (((atomicLoad(&S_[157184 + (s * 3)]) * fb) / 1024) - ((atomicLoad(&S_[157184 + (b * 3)]) * (1024 - fb)) / 1024));
      var ry: i32 = (((atomicLoad(&S_[157184 + ((s * 3) + 1)]) * fb) / 1024) - ((atomicLoad(&S_[157184 + ((b * 3) + 1)]) * (1024 - fb)) / 1024));
      var rz: i32 = (((atomicLoad(&S_[157184 + ((s * 3) + 2)]) * fb) / 1024) - ((atomicLoad(&S_[157184 + ((b * 3) + 2)]) * (1024 - fb)) / 1024));
      var ra: i32 = (((((rx * sx) + (ry * sy)) + (rz * sz)) * 1024) / sl);
      var rc: i32 = (((((rx * tx) + (ry * ty)) + (rz * tz)) * 1024) / tl);
      var rr: i32 = (2 * root((((ra * ra) / 4) + ((rc * rc) / 4))));
      var sg: i32 = select(1, (-1), (rc < 0));
      var dx: i32 = (((((0 - ra) * sx) * 1024) / sl) + (((((sg * rr) - rc) * tx) * 1024) / tl));
      var dy: i32 = (((((0 - ra) * sy) * 1024) / sl) + (((((sg * rr) - rc) * ty) * 1024) / tl));
      var dz: i32 = (((((0 - ra) * sz) * 1024) / sl) + (((((sg * rr) - rc) * tz) * 1024) / tl));
      atomicAdd(&S_[157218 + (s * 3)], dx);
      atomicAdd(&S_[157218 + ((s * 3) + 1)], dy);
      atomicAdd(&S_[157218 + ((s * 3) + 2)], dz);
      if ((C[24772 + b] > 0)) {
        atomicSub(&S_[157218 + (b * 3)], dx);
        atomicSub(&S_[157218 + ((b * 3) + 1)], dy);
        atomicSub(&S_[157218 + ((b * 3) + 2)], dz);
      }
      var av: i32 = (((atomicLoad(&S_[157212 + (s * 3)]) * sx) + (atomicLoad(&S_[157212 + ((s * 3) + 1)]) * sy)) + (atomicLoad(&S_[157212 + ((s * 3) + 2)]) * sz));
      atomicSub(&S_[157212 + (s * 3)], ((av * sx) / ss));
      atomicSub(&S_[157212 + ((s * 3) + 1)], ((av * sy) / ss));
      atomicSub(&S_[157212 + ((s * 3) + 2)], ((av * sz) / ss));
    }
  }
}

@compute @workgroup_size(64) fn rule5_turned(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  for (var i: i32 = 0; i < 3; i++) {
    atomicAdd(&S_[157184 + ((s * 3) + i)], atomicLoad(&S_[157218 + ((s * 3) + i)]));
    atomicAdd(&S_[157196 + ((s * 3) + i)], atomicLoad(&S_[157218 + ((s * 3) + i)]));
    atomicStore(&S_[157218 + ((s * 3) + i)], 0);
  }
}
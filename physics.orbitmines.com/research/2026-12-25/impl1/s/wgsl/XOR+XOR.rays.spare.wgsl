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
  atomicStore(&S_[304796 + s], 1);
}

@compute @workgroup_size(64) fn rule0(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  var o: i32 = C[0 + r];
  if ((o > r)) {
    if (((atomicLoad(&S_[295008 + (r / W)]) == 1) && (atomicLoad(&S_[295008 + (o / W)]) == 1))) {
      var flip: i32 = (rnd(31, r) % 2);
      var a: i32 = select(o, r, (flip == 0));
      var b: i32 = select(r, o, (flip == 0));
      if (((atomicLoad(&S_[0 + a]) > 0) && (atomicLoad(&S_[0 + b]) > 0))) {
        if ((atomicLoad(&S_[12288 + a]) == atomicLoad(&S_[12288 + b]))) {
          atomicAdd(&S_[270336 + a], 1);
          atomicAdd(&S_[282624 + a], 1);
          atomicAdd(&S_[270336 + b], 1);
          atomicAdd(&S_[282624 + b], 1);
          var v0: i32 = C[0 + a];
          if ((v0 >= 0)) {
            var v1: i32 = (v0 / W);
            if ((atomicLoad(&S_[295008 + v1]) != 1)) {
              atomicStore(&S_[295008 + v1], 2);
            } else {
              atomicAdd(&S_[298592 + v1], 1);
              var v2: i32 = v1;
              for (var i: i32 = 0; i < 64; i++) {
                if ((v2 >= 0)) {
                  atomicAdd(&S_[296544 + v2], 1);
                  v2 = atomicLoad(&S_[296032 + v2]);
                }
              }
            }
          }
        } else {
          atomicAdd(&S_[110592 + a], 1);
          atomicAdd(&S_[110592 + b], 1);
          var v3: i32 = C[12288 + a];
          if (!(atomicLoad(&S_[0 + v3]) > 0)) {
            var v4: i32 = C[12288 + a];
            var v5: i32 = C[0 + v4];
            if ((v5 >= 0)) {
              var v6: i32 = (v5 / W);
              if ((atomicLoad(&S_[295008 + v6]) != 1)) {
                atomicStore(&S_[295008 + v6], 2);
              } else {
                atomicAdd(&S_[298592 + v6], 1);
                var v7: i32 = v6;
                for (var i: i32 = 0; i < 64; i++) {
                  if ((v7 >= 0)) {
                    atomicAdd(&S_[296544 + v7], 1);
                    v7 = atomicLoad(&S_[296032 + v7]);
                  }
                }
              }
            }
          }
          var v8: i32 = C[12288 + b];
          if (!(atomicLoad(&S_[0 + v8]) > 0)) {
            var v9: i32 = C[12288 + b];
            var v10: i32 = C[0 + v9];
            if ((v10 >= 0)) {
              var v11: i32 = (v10 / W);
              if ((atomicLoad(&S_[295008 + v11]) != 1)) {
                atomicStore(&S_[295008 + v11], 2);
              } else {
                atomicAdd(&S_[298592 + v11], 1);
                var v12: i32 = v11;
                for (var i: i32 = 0; i < 64; i++) {
                  if ((v12 >= 0)) {
                    atomicAdd(&S_[296544 + v12], 1);
                    v12 = atomicLoad(&S_[296032 + v12]);
                  }
                }
              }
            }
          }
          var v13: i32 = (a / W);
          var v14: i32 = (b / W);
          atomicAdd(&S_[61440 + a], 1);
          atomicStore(&S_[86016 + a], (U.tick + 1));
          atomicAdd(&S_[297056 + v13], 1);
          atomicAdd(&S_[297056 + v14], 1);
          if (((atomicLoad(&S_[296032 + v13]) < 0) && (atomicLoad(&S_[296032 + v14]) < 0))) {
            atomicStore(&S_[135168 + a], (1 + rnd(30, r)));
          }
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule0_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[295008 + n]) == 2)) {
    atomicStore(&S_[295008 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule0_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if (((atomicLoad(&S_[110592 + r]) > 0) || (atomicLoad(&S_[122880 + r]) > 0))) {
    atomicStore(&S_[0 + r], select(1, 0, (atomicLoad(&S_[110592 + r]) > 0)));
    atomicStore(&S_[110592 + r], 0);
    atomicStore(&S_[122880 + r], 0);
  }
  if ((atomicLoad(&S_[208896 + r]) > 0)) {
    atomicStore(&S_[12288 + r], max((-1), min(1, atomicLoad(&S_[196608 + r]))));
    atomicStore(&S_[196608 + r], 0);
    atomicStore(&S_[208896 + r], 0);
  }
  if ((atomicLoad(&S_[245760 + r]) > 0)) {
    atomicStore(&S_[24576 + r], max((-1), min(1, atomicLoad(&S_[233472 + r]))));
    atomicStore(&S_[233472 + r], 0);
    atomicStore(&S_[245760 + r], 0);
  }
  if ((atomicLoad(&S_[282624 + r]) > 0)) {
    atomicStore(&S_[36864 + r], max(0, min(1, atomicLoad(&S_[270336 + r]))));
    atomicStore(&S_[270336 + r], 0);
    atomicStore(&S_[282624 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[12288 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[24576 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[36864 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule0_coin(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[135168 + r]) > 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((u != v)) {
      atomicMax(&S_[301664 + u], atomicLoad(&S_[135168 + r]));
      atomicMax(&S_[301664 + v], atomicLoad(&S_[135168 + r]));
    }
  }
}

@compute @workgroup_size(64) fn rule0_pick(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[135168 + r]) > 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((atomicLoad(&S_[301664 + u]) == atomicLoad(&S_[135168 + r]))) {
      atomicMax(&S_[302176 + u], (r + 1));
    }
    if ((atomicLoad(&S_[301664 + v]) == atomicLoad(&S_[135168 + r]))) {
      atomicMax(&S_[302176 + v], (r + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule0_take(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var r: i32 = (atomicLoad(&S_[302176 + n]) - 1);
  if ((r >= 0)) {
    var u: i32 = (r / W);
    var v: i32 = (C[0 + r] / W);
    if ((((n == u) && (atomicLoad(&S_[302176 + v]) == (r + 1))) && (u != v))) {
      var body: i32 = atomicLoad(&S_[295520 + v]);
      var free: i32 = 1;
      if ((body >= 0)) {
        free = 0;
      }
      var a0: i32 = r;
      var x0: i32 = (a0 / W);
      var y0: i32 = (C[0 + a0] / W);
      var s0: i32 = atomicLoad(&S_[295520 + x0]);
      if ((((s0 >= 0) && (atomicLoad(&S_[295520 + y0]) != s0)) && (atomicLoad(&S_[147456 + a0]) == (s0 + 1)))) {
        var e0: i32 = (a0 - (x0 * W));
        atomicAdd(&S_[304776 + (s0 * 3)], (C[24648 + (e0 * 3)] * 2048));
        atomicAdd(&S_[304776 + ((s0 * 3) + 1)], (C[24648 + ((e0 * 3) + 1)] * 2048));
        atomicAdd(&S_[304776 + ((s0 * 3) + 2)], (C[24648 + ((e0 * 3) + 2)] * 2048));
      }
      var a1: i32 = C[0 + r];
      var x1: i32 = (a1 / W);
      var y1: i32 = (C[0 + a1] / W);
      var s1: i32 = atomicLoad(&S_[295520 + x1]);
      if ((((s1 >= 0) && (atomicLoad(&S_[295520 + y1]) != s1)) && (atomicLoad(&S_[147456 + a1]) == (s1 + 1)))) {
        var e1: i32 = (a1 - (x1 * W));
        atomicAdd(&S_[304776 + (s1 * 3)], (C[24648 + (e1 * 3)] * 2048));
        atomicAdd(&S_[304776 + ((s1 * 3) + 1)], (C[24648 + ((e1 * 3) + 1)] * 2048));
        atomicAdd(&S_[304776 + ((s1 * 3) + 2)], (C[24648 + ((e1 * 3) + 2)] * 2048));
      }
      if ((free == 1)) {
        atomicStore(&S_[302688 + n], (v + 1));
      }
    }
  }
}

@compute @workgroup_size(64) fn rule0_pushed(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  for (var i: i32 = 0; i < 3; i++) {
    var whole: i32 = (atomicLoad(&S_[304776 + ((s * 3) + i)]) / 4096);
    atomicAdd(&S_[304736 + ((s * 3) + i)], whole);
    atomicSub(&S_[304776 + ((s * 3) + i)], (whole * 4096));
  }
}

@compute @workgroup_size(64) fn rule0_fold(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var v: i32 = (atomicLoad(&S_[302688 + n]) - 1);
  if ((v >= 0)) {
    atomicStore(&S_[296032 + v], n);
    atomicStore(&S_[299104 + v], U.tick);
    atomicAdd(&S_[296544 + n], atomicLoad(&S_[296544 + v]));
    if ((atomicLoad(&S_[295520 + v]) >= 0)) {
      atomicStore(&S_[295520 + n], atomicLoad(&S_[295520 + v]));
      atomicStore(&S_[295520 + v], (-1));
    }
  }
}

@compute @workgroup_size(64) fn rule0_clear(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[301664 + n], 0);
  atomicStore(&S_[302176 + n], 0);
  atomicStore(&S_[302688 + n], 0);
}

@compute @workgroup_size(64) fn rule0_offered(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[135168 + r], 0);
}

@compute @workgroup_size(64) fn rule0_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[299616 + n], 0);
  atomicStore(&S_[300128 + n], 0);
}

@compute @workgroup_size(64) fn rule0_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[296032 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[300128 + k], (atomicLoad(&S_[299104 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule0_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[296032 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[300128 + k]) == (atomicLoad(&S_[299104 + n]) + 1))) {
      atomicMax(&S_[299616 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule1(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[295008 + (r / W)]) == 1)) {
    if ((atomicLoad(&S_[0 + r]) > 0)) {
      var v0: i32 = select(0, 1, (atomicLoad(&S_[36864 + r]) == 1));
      var v1: i32 = C[12288 + r];
      var v2: i32 = C[0 + v1];
      var v3: i32 = select((-1), C[12288 + max(v2, 0)], (v2 >= 0));
      var v5: i32 = (r / W);
      var v6: i32 = (r - (v5 * W));
      var v4: i32 = r;
      if ((atomicLoad(&S_[24576 + r]) != 0)) {
        var v7: i32 = 0;
        var v8: i32 = 0;
        var v9: i32 = 0;
        for (var v14: i32 = 0; v14 < W; v14++) {
          var v13: i32 = ((v5 * W) + v14);
          if (((v14 != v6) && (atomicLoad(&S_[0 + v13]) > 0))) {
            if ((0 == 1)) {
              v9 = (v9 + (atomicLoad(&S_[12288 + v13]) * 256));
            } else {
              v7 = (v7 + (atomicLoad(&S_[12288 + v13]) * C[24576 + (v14 * 3)]));
              v8 = (v8 + (atomicLoad(&S_[12288 + v13]) * C[24576 + ((v14 * 3) + 1)]));
              v9 = (v9 + (atomicLoad(&S_[12288 + v13]) * C[24576 + ((v14 * 3) + 2)]));
            }
          }
        }
        var v10: i32 = root((((v7 * v7) + (v8 * v8)) + (v9 * v9)));
        if (((rnd(32, r) % 256) < v10)) {
          var ux: i32 = C[24576 + (v6 * 3)];
          var uy: i32 = C[24576 + ((v6 * 3) + 1)];
          var uz: i32 = C[24576 + ((v6 * 3) + 2)];
          var cx: i32 = (atomicLoad(&S_[24576 + r]) * ((uy * v9) - (uz * v8)));
          var cy: i32 = (atomicLoad(&S_[24576 + r]) * ((uz * v7) - (ux * v9)));
          var cz: i32 = (atomicLoad(&S_[24576 + r]) * ((ux * v8) - (uy * v7)));
          var v11: i32 = (-100000);
          var v12: i32 = 0;
          var v15: i32 = 0;
          for (var e2: i32 = 0; e2 < W; e2++) {
            var ex: i32 = C[24576 + (e2 * 3)];
            var ey: i32 = C[24576 + ((e2 * 3) + 1)];
            var ez: i32 = C[24576 + ((e2 * 3) + 2)];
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
      var v17: i32 = select((-1), C[12288 + max(v16, 0)], (v16 >= 0));
      var v18: i32 = select(v17, v3, (v0 == 1));
      if ((v18 >= 0)) {
        atomicAdd(&S_[98304 + v18], atomicLoad(&S_[0 + r]));
        atomicMax(&S_[73728 + v18], (r + 1));
        atomicAdd(&S_[184320 + v18], atomicLoad(&S_[12288 + r]));
        atomicAdd(&S_[221184 + v18], atomicLoad(&S_[24576 + r]));
        var v19: i32 = (v18 / W);
        if ((atomicLoad(&S_[295008 + v19]) != 1)) {
          atomicStore(&S_[295008 + v19], 2);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule1_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[295008 + n]) == 2)) {
    atomicStore(&S_[295008 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule1_land(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[0 + r], min(atomicLoad(&S_[98304 + r]), 1));
  atomicStore(&S_[12288 + r], select(0, max((-1), min(1, atomicLoad(&S_[184320 + r]))), (atomicLoad(&S_[0 + r]) > 0)));
  atomicStore(&S_[184320 + r], 0);
  if ((atomicLoad(&S_[12288 + r]) == 0)) {
    atomicStore(&S_[0 + r], 0);
  }
  atomicStore(&S_[24576 + r], select(0, max((-1), min(1, atomicLoad(&S_[221184 + r]))), (atomicLoad(&S_[0 + r]) > 0)));
  atomicStore(&S_[221184 + r], 0);
  atomicStore(&S_[36864 + r], 0);
  atomicStore(&S_[98304 + r], 0);
}

@compute @workgroup_size(64) fn rule2(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[295008 + n]) == 1)) {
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
        var a: i32 = ((n * W) + atomicLoad(&S_[49152 + (k * 4)]));
        var b: i32 = ((n * W) + atomicLoad(&S_[49152 + ((k * 4) + 1)]));
        var e: i32 = ((n * W) + atomicLoad(&S_[49152 + ((k * 4) + 2)]));
        var f: i32 = ((n * W) + atomicLoad(&S_[49152 + ((k * 4) + 3)]));
        if (((((atomicLoad(&S_[0 + a]) > 0) && (atomicLoad(&S_[0 + b]) > 0)) && (atomicLoad(&S_[0 + e]) == 0)) && (atomicLoad(&S_[0 + f]) == 0))) {
          atomicStore(&S_[0 + a], 0);
          atomicStore(&S_[0 + b], 0);
          atomicStore(&S_[0 + e], 1);
          atomicStore(&S_[0 + f], 1);
          atomicStore(&S_[12288 + e], atomicLoad(&S_[12288 + a]));
          atomicStore(&S_[12288 + f], atomicLoad(&S_[12288 + b]));
          atomicStore(&S_[12288 + a], 0);
          atomicStore(&S_[12288 + b], 0);
          atomicStore(&S_[24576 + e], atomicLoad(&S_[24576 + a]));
          atomicStore(&S_[24576 + f], atomicLoad(&S_[24576 + b]));
          atomicStore(&S_[24576 + a], 0);
          atomicStore(&S_[24576 + b], 0);
          atomicStore(&S_[36864 + e], atomicLoad(&S_[36864 + a]));
          atomicStore(&S_[36864 + f], atomicLoad(&S_[36864 + b]));
          atomicStore(&S_[36864 + a], 0);
          atomicStore(&S_[36864 + b], 0);
        } else {
          if (((((atomicLoad(&S_[0 + a]) == 0) && (atomicLoad(&S_[0 + b]) == 0)) && (atomicLoad(&S_[0 + e]) > 0)) && (atomicLoad(&S_[0 + f]) > 0))) {
            atomicStore(&S_[0 + a], 1);
            atomicStore(&S_[0 + b], 1);
            atomicStore(&S_[0 + e], 0);
            atomicStore(&S_[0 + f], 0);
            atomicStore(&S_[12288 + a], atomicLoad(&S_[12288 + e]));
            atomicStore(&S_[12288 + b], atomicLoad(&S_[12288 + f]));
            atomicStore(&S_[12288 + e], 0);
            atomicStore(&S_[12288 + f], 0);
            atomicStore(&S_[24576 + a], atomicLoad(&S_[24576 + e]));
            atomicStore(&S_[24576 + b], atomicLoad(&S_[24576 + f]));
            atomicStore(&S_[24576 + e], 0);
            atomicStore(&S_[24576 + f], 0);
            atomicStore(&S_[36864 + a], atomicLoad(&S_[36864 + e]));
            atomicStore(&S_[36864 + b], atomicLoad(&S_[36864 + f]));
            atomicStore(&S_[36864 + e], 0);
            atomicStore(&S_[36864 + f], 0);
          }
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if (((atomicLoad(&S_[295008 + n]) == 1) && (1 == 1))) {
    var ok: i32 = 1;
    var any: i32 = 0;
    for (var d: i32 = 0; d < W; d++) {
      var r: i32 = ((n * W) + d);
      var b: i32 = C[12288 + r];
      if (((atomicLoad(&S_[0 + r]) == 0) && (atomicLoad(&S_[0 + b]) == 0))) {
        any = 1;
        var q: i32 = C[0 + r];
        if (((q >= 0) && (atomicLoad(&S_[295008 + (q / W)]) == 1))) {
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
          if (((q >= 0) && (atomicLoad(&S_[295008 + (q / W)]) == 1))) {
            atomicAdd(&S_[122880 + C[12288 + q]], 1);
            atomicAdd(&S_[196608 + C[12288 + q]], (select((-1), 1, ((rnd(78, min(r, b)) % 2) == 0)) * select((-1), 1, (r < b))));
          }
        }
      }
      if ((0 == 0)) {
        for (var v0: i32 = 0; v0 < W; v0++) {
          var v1: i32 = ((n * W) + v0);
          atomicStore(&S_[61440 + v1], 0);
        }
        var v2: i32 = select(n, (atomicLoad(&S_[299616 + n]) - 1), (atomicLoad(&S_[296032 + n]) < 0));
        if ((v2 >= 0)) {
          atomicStore(&S_[300640 + v2], 1);
        } else {
          var v3: i32 = (-1);
          for (var v4: i32 = 0; v4 < W; v4++) {
            var v5: i32 = ((n * W) + v4);
            var v6: i32 = C[0 + v5];
            if (((v3 < 0) && (v6 >= 0))) {
              var v7: i32 = (v6 / W);
              if ((atomicLoad(&S_[295008 + v7]) != 1)) {
                v3 = v7;
              }
            }
          }
          if ((v3 >= 0)) {
            atomicStore(&S_[295008 + v3], 2);
          } else {
            atomicAdd(&S_[296544 + n], 1);
          }
        }
        atomicAdd(&S_[297568 + n], 1);
        atomicStore(&S_[298080 + n], (U.tick + 1));
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[122880 + r]) > 0)) {
    atomicStore(&S_[0 + r], 1);
    atomicStore(&S_[122880 + r], 0);
    atomicStore(&S_[24576 + r], 0);
    atomicStore(&S_[36864 + r], 0);
    atomicStore(&S_[12288 + r], select(select(select((-1), 1, ((rnd(79, r) % 2) == 0)), (-1), (atomicLoad(&S_[196608 + r]) < 0)), 1, (atomicLoad(&S_[196608 + r]) > 0)));
    atomicStore(&S_[196608 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule3_lose(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[300640 + n]) == 1)) {
    var k: i32 = atomicLoad(&S_[296032 + n]);
    var on: i32 = select(0, 1, (k >= 0));
    for (var i: i32 = 0; i < 64; i++) {
      if ((on == 1)) {
        atomicAdd(&S_[301152 + k], atomicLoad(&S_[296544 + n]));
        if (((atomicLoad(&S_[300640 + k]) == 1) || (atomicLoad(&S_[296032 + k]) < 0))) {
          on = 0;
        } else {
          k = atomicLoad(&S_[296032 + k]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule3_return(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicSub(&S_[296544 + n], atomicLoad(&S_[301152 + n]));
  atomicStore(&S_[301152 + n], 0);
  if ((atomicLoad(&S_[300640 + n]) == 1)) {
    atomicStore(&S_[296032 + n], (-1));
    atomicStore(&S_[300640 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule3_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[299616 + n], 0);
  atomicStore(&S_[300128 + n], 0);
}

@compute @workgroup_size(64) fn rule3_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[296032 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[300128 + k], (atomicLoad(&S_[299104 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule3_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[296032 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[300128 + k]) == (atomicLoad(&S_[299104 + n]) + 1))) {
      atomicMax(&S_[299616 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule3_there(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[295008 + n]) == 2)) {
    atomicStore(&S_[295008 + n], 1);
  }
}

@compute @workgroup_size(64) fn rule4_aim(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  atomicStore(&S_[304790 + s], 0);
  if ((C[24772 + s] > 0)) {
    var nw: i32 = 0;
    var px: i32 = (atomicLoad(&S_[304736 + (s * 3)]) * 65536);
    var py: i32 = (atomicLoad(&S_[304736 + ((s * 3) + 1)]) * 65536);
    var pz: i32 = (atomicLoad(&S_[304736 + ((s * 3) + 2)]) * 65536);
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
    var ax: i32 = (atomicLoad(&S_[304764 + (s * 3)]) + ix);
    var ay: i32 = (atomicLoad(&S_[304764 + ((s * 3) + 1)]) + iy);
    var az: i32 = (atomicLoad(&S_[304764 + ((s * 3) + 2)]) + iz);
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
    atomicStore(&S_[304790 + s], nw);
  }
}

@compute @workgroup_size(64) fn rule4_own0(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  atomicStore(&S_[159744 + r], atomicLoad(&S_[147456 + r]));
  atomicStore(&S_[172032 + r], atomicLoad(&S_[0 + r]));
}

@compute @workgroup_size(64) fn rule4(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if ((atomicLoad(&S_[295008 + (r / W)]) == 1)) {
    var v0: i32 = (r / W);
    var v1: i32 = atomicLoad(&S_[295520 + v0]);
    var v2: i32 = 0;
    if ((v1 >= 0)) {
      if ((((atomicLoad(&S_[304796 + v1]) > 0) && (atomicLoad(&S_[304802 + (((v1 * W) + r) - (v0 * W))]) > 0)) && (rnd(80, r) < C[24720 + (((v1 * W) + r) - (v0 * W))]))) {
        v2 = 1;
      }
    }
    var v3: i32 = (r / W);
    var v4: i32 = atomicLoad(&S_[295520 + v3]);
    var v7: i32 = (r - ((r / W) * W));
    var v5: i32 = 1;
    if ((v4 >= 0)) {
      var v6: i32 = atomicLoad(&S_[304790 + max(v4, 0)]);
      if ((v6 > 0)) {
        if ((((C[24648 + (v7 * 3)] == C[24648 + ((v6 - 1) * 3)]) && (C[24648 + ((v7 * 3) + 1)] == C[24648 + (((v6 - 1) * 3) + 1)])) && (C[24648 + ((v7 * 3) + 2)] == C[24648 + (((v6 - 1) * 3) + 2)]))) {
          v5 = 0;
        }
      }
    }
    if (((v2 == 1) && (v5 == 1))) {
      var v8: i32 = (r / W);
      var v9: i32 = atomicLoad(&S_[295520 + v8]);
      if ((r >= 0)) {
        if (!(atomicLoad(&S_[0 + r]) > 0)) {
          atomicAdd(&S_[122880 + r], 1);
          var v10: i32 = select(0, (C[24774 + ((max(v9, 0) * W) + (r - ((r / W) * W)))] * (1 - (2 * atomicLoad(&S_[294912 + ((max(v9, 0) * W) + (r - ((r / W) * W)))])))), (v9 >= 0));
          atomicAdd(&S_[196608 + r], v10);
          atomicAdd(&S_[208896 + r], 1);
          var v11: i32 = select(0, (C[24822 + ((max(v9, 0) * W) + (r - ((r / W) * W)))] * (1 - (2 * atomicLoad(&S_[294960 + ((max(v9, 0) * W) + (r - ((r / W) * W)))])))), (v9 >= 0));
          atomicAdd(&S_[233472 + r], v11);
          atomicAdd(&S_[245760 + r], 1);
        }
        var v12: i32 = (r - ((r / W) * W));
        if ((v9 >= 0)) {
          atomicSub(&S_[304736 + ((v9 * 3) + 0)], C[24648 + ((v12 * 3) + 0)]);
          atomicSub(&S_[304748 + ((v9 * 3) + 0)], C[24648 + ((v12 * 3) + 0)]);
          atomicSub(&S_[304736 + ((v9 * 3) + 1)], C[24648 + ((v12 * 3) + 1)]);
          atomicSub(&S_[304748 + ((v9 * 3) + 1)], C[24648 + ((v12 * 3) + 1)]);
          atomicSub(&S_[304736 + ((v9 * 3) + 2)], C[24648 + ((v12 * 3) + 2)]);
          atomicSub(&S_[304748 + ((v9 * 3) + 2)], C[24648 + ((v12 * 3) + 2)]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule4_done(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  if (((atomicLoad(&S_[110592 + r]) > 0) || (atomicLoad(&S_[122880 + r]) > 0))) {
    atomicStore(&S_[0 + r], select(1, 0, (atomicLoad(&S_[110592 + r]) > 0)));
    atomicStore(&S_[110592 + r], 0);
    atomicStore(&S_[122880 + r], 0);
  }
  if ((atomicLoad(&S_[208896 + r]) > 0)) {
    atomicStore(&S_[12288 + r], max((-1), min(1, atomicLoad(&S_[196608 + r]))));
    atomicStore(&S_[196608 + r], 0);
    atomicStore(&S_[208896 + r], 0);
  }
  if ((atomicLoad(&S_[245760 + r]) > 0)) {
    atomicStore(&S_[24576 + r], max((-1), min(1, atomicLoad(&S_[233472 + r]))));
    atomicStore(&S_[233472 + r], 0);
    atomicStore(&S_[245760 + r], 0);
  }
  if ((atomicLoad(&S_[282624 + r]) > 0)) {
    atomicStore(&S_[36864 + r], max(0, min(1, atomicLoad(&S_[270336 + r]))));
    atomicStore(&S_[270336 + r], 0);
    atomicStore(&S_[282624 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[12288 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[24576 + r], 0);
  }
  if ((atomicLoad(&S_[0 + r]) == 0)) {
    atomicStore(&S_[36864 + r], 0);
  }
}

@compute @workgroup_size(64) fn rule4_own(@builtin(global_invocation_id) id: vec3u) {
  let r = i32(id.x + id.y * 4194240u);
  if (r >= P * W) { return; }
  var n: i32 = (r / W);
  var s: i32 = atomicLoad(&S_[295520 + n]);
  var v: i32 = 0;
  if (((s >= 0) && (atomicLoad(&S_[0 + r]) > 0))) {
    if ((atomicLoad(&S_[172032 + r]) == 0)) {
      v = (s + 1);
    } else {
      var b: i32 = C[0 + C[12288 + r]];
      if ((b >= 0)) {
        if (((atomicLoad(&S_[295520 + (b / W)]) == s) && (atomicLoad(&S_[159744 + b]) == (s + 1)))) {
          v = (s + 1);
        }
      }
    }
  }
  atomicStore(&S_[147456 + r], v);
}

@compute @workgroup_size(64) fn rule5(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  atomicStore(&S_[304782 + s], 0);
  atomicStore(&S_[304786 + s], 0);
  atomicStore(&S_[304788 + s], 0);
  atomicStore(&S_[304792 + s], 0);
  atomicStore(&S_[304794 + s], 0);
  var k: i32 = atomicLoad(&S_[304798 + s]);
  var seen: i32 = 0;
  var fired: i32 = 0;
  var grew: i32 = 0;
  for (var i: i32 = 0; i < atomicLoad(&S_[304800 + s]); i++) {
    if ((k >= 0)) {
      for (var d: i32 = 0; d < W; d++) {
        var o: i32 = C[0 + ((k * W) + d)];
        if ((o >= 0)) {
          var q: i32 = (o / W);
          if ((atomicLoad(&S_[295520 + q]) != s)) {
            seen = (seen + 1);
            if ((atomicLoad(&S_[298080 + q]) == (U.tick + 1))) {
              fired = (fired + 1);
            }
            grew = (grew + atomicLoad(&S_[298592 + q]));
          }
        }
      }
      k = atomicLoad(&S_[303712 + k]);
    }
  }
  atomicStore(&S_[304760 + (s * 2)], ((atomicLoad(&S_[304760 + (s * 2)]) - (atomicLoad(&S_[304760 + (s * 2)]) / 256)) + ((fired * 4096) / max(1, seen))));
  atomicStore(&S_[304760 + ((s * 2) + 1)], ((atomicLoad(&S_[304760 + ((s * 2) + 1)]) - (atomicLoad(&S_[304760 + ((s * 2) + 1)]) / 256)) + ((grew * 4096) / max(1, seen))));
  var a0: i32 = (((atomicLoad(&S_[304760 + (s * 2)]) / 256) * (atomicLoad(&S_[304760 + ((s * 2) + 1)]) / 256)) / (4096 * 3));
  for (var i: i32 = 0; i < 3; i++) {
    var kick: i32 = (atomicLoad(&S_[304736 + ((s * 3) + i)]) - atomicLoad(&S_[304748 + ((s * 3) + i)]));
    atomicStore(&S_[304742 + ((s * 3) + i)], ((atomicLoad(&S_[304742 + ((s * 3) + i)]) - (atomicLoad(&S_[304742 + ((s * 3) + i)]) / 256)) + (max((-64), min(64, kick)) * 4096)));
  }
  var hx: i32 = max((-26000), min(26000, (atomicLoad(&S_[304742 + (s * 3)]) / 256)));
  var hy: i32 = max((-26000), min(26000, (atomicLoad(&S_[304742 + ((s * 3) + 1)]) / 256)));
  var hz: i32 = max((-26000), min(26000, (atomicLoad(&S_[304742 + ((s * 3) + 2)]) / 256)));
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
    var h: i32 = max((-26000), min(26000, (atomicLoad(&S_[304742 + ((s * 3) + i)]) / 256)));
    atomicStore(&S_[304754 + ((s * 3) + i)], ((atomicLoad(&S_[304754 + ((s * 3) + i)]) + ((nu / 4096) * h)) + (((nu - ((nu / 4096) * 4096)) * h) / 4096)));
    var whole: i32 = 0;
    if ((atomicLoad(&S_[304754 + ((s * 3) + i)]) >= 4096)) {
      whole = (atomicLoad(&S_[304754 + ((s * 3) + i)]) / 4096);
    }
    if ((atomicLoad(&S_[304754 + ((s * 3) + i)]) <= (-4096))) {
      whole = (0 - ((0 - atomicLoad(&S_[304754 + ((s * 3) + i)])) / 4096));
    }
    atomicAdd(&S_[304736 + ((s * 3) + i)], whole);
    atomicSub(&S_[304754 + ((s * 3) + i)], (whole * 4096));
    atomicStore(&S_[304748 + ((s * 3) + i)], atomicLoad(&S_[304736 + ((s * 3) + i)]));
  }
  if ((C[24772 + s] > 0)) {
    var px: i32 = (atomicLoad(&S_[304736 + (s * 3)]) * 65536);
    var py: i32 = (atomicLoad(&S_[304736 + ((s * 3) + 1)]) * 65536);
    var pz: i32 = (atomicLoad(&S_[304736 + ((s * 3) + 2)]) * 65536);
    var most: i32 = max(max(C[24768 + s], max(px, (0 - px))), max(max(py, (0 - py)), max(pz, (0 - pz))));
    var fine: i32 = max(1, (20000 / max(1, most)));
    var cut: i32 = max(1, (most / 20000));
    var m: i32 = ((C[24768 + s] * fine) / cut);
    px = ((px * fine) / cut);
    py = ((py * fine) / cut);
    pz = ((pz * fine) / cut);
    var size: i32 = max(1, root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))));
    atomicStore(&S_[304784 + s], ((m * 1024) / size));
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
    var ax: i32 = (atomicLoad(&S_[304764 + (s * 3)]) + ix);
    var ay: i32 = (atomicLoad(&S_[304764 + ((s * 3) + 1)]) + iy);
    var az: i32 = (atomicLoad(&S_[304764 + ((s * 3) + 2)]) + iz);
    atomicStore(&S_[304764 + (s * 3)], ax);
    atomicStore(&S_[304764 + ((s * 3) + 1)], ay);
    atomicStore(&S_[304764 + ((s * 3) + 2)], az);
    most = 0;
    var ties: i32 = 0;
    for (var d: i32 = 0; d < WAYS; d++) {
      var along: i32 = (((ax * C[24648 + (d * 3)]) + (ay * C[24648 + ((d * 3) + 1)])) + (az * C[24648 + ((d * 3) + 2)]));
      var stepsq: i32 = (1024 * (((C[24648 + (d * 3)] * C[24648 + (d * 3)]) + (C[24648 + ((d * 3) + 1)] * C[24648 + ((d * 3) + 1)])) + (C[24648 + ((d * 3) + 2)] * C[24648 + ((d * 3) + 2)])));
      var fit: i32 = ((2 * along) - stepsq);
      if (((along >= stepsq) && (fit > 0))) {
        if ((fit > most)) {
          most = fit;
          atomicStore(&S_[304786 + s], (d + 1));
          ties = 1;
        } else {
          if ((fit == most)) {
            ties = (ties + 1);
            if (((rnd(65521, ((s * WAYS) + d)) % ties) == 0)) {
              atomicStore(&S_[304786 + s], (d + 1));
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
  atomicStore(&S_[298592 + n], 0);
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
      var s: i32 = atomicLoad(&S_[295520 + o]);
      if ((s >= 0)) {
        if ((atomicLoad(&S_[304786 + s]) > 0)) {
          var a: i32 = C[0 + (((o * W) + atomicLoad(&S_[304786 + s])) - 1)];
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
  atomicStore(&S_[302688 + n], best);
}

@compute @workgroup_size(64) fn rule5_ahead(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[295520 + n]);
  if ((s >= 0)) {
    if ((atomicLoad(&S_[304786 + s]) > 0)) {
      var q: i32 = C[0 + (((n * W) + atomicLoad(&S_[304786 + s])) - 1)];
      var free: i32 = 0;
      if ((q >= 0)) {
        var m: i32 = (q / W);
        if ((((atomicLoad(&S_[295520 + m]) < 0) || (atomicLoad(&S_[295520 + m]) == s)) && (atomicLoad(&S_[302688 + m]) == (s + 1)))) {
          free = 1;
        }
        if (((atomicLoad(&S_[295520 + m]) >= 0) && (atomicLoad(&S_[295520 + m]) != s))) {
          atomicMax(&S_[304792 + s], (atomicLoad(&S_[295520 + m]) + 1));
        }
        var nx: i32 = atomicLoad(&S_[303712 + n]);
        var nn: i32 = (-1);
        if ((nx >= 0)) {
          var q2: i32 = C[0 + (((nx * W) + atomicLoad(&S_[304786 + s])) - 1)];
          if ((q2 >= 0)) {
            nn = (q2 / W);
          }
        }
        if ((free == 1)) {
          atomicStore(&S_[304224 + m], nn);
        }
      }
      if ((free == 0)) {
        atomicStore(&S_[304788 + s], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_side(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  if ((((atomicLoad(&S_[304788 + s]) == 1) && (atomicLoad(&S_[304792 + s]) > 0)) && (atomicLoad(&S_[304786 + s]) > 0))) {
    var d: i32 = (atomicLoad(&S_[304786 + s]) - 1);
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
        var k: i32 = atomicLoad(&S_[304798 + s]);
        for (var i: i32 = 0; i < atomicLoad(&S_[304800 + s]); i++) {
          if ((k >= 0)) {
            var a: i32 = C[0 + ((k * W) + e)];
            if ((a < 0)) {
              open = 0;
            } else {
              if (((atomicLoad(&S_[295520 + (a / W)]) >= 0) && (atomicLoad(&S_[295520 + (a / W)]) != s))) {
                open = 0;
              }
            }
            k = atomicLoad(&S_[303712 + k]);
          }
        }
        if ((((near == 1) && (open == 1)) && (((tx != 0) || (ty != 0)) || (tz != 0)))) {
          var fit: i32 = (((atomicLoad(&S_[304764 + (s * 3)]) * C[24648 + (e * 3)]) + (atomicLoad(&S_[304764 + ((s * 3) + 1)]) * C[24648 + ((e * 3) + 1)])) + (atomicLoad(&S_[304764 + ((s * 3) + 2)]) * C[24648 + ((e * 3) + 2)]));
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
      atomicStore(&S_[304794 + s], (d + 1));
      atomicStore(&S_[304786 + s], pick);
      atomicStore(&S_[304788 + s], 0);
    }
  }
}

@compute @workgroup_size(64) fn rule5_claim2(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var best: i32 = 0;
  var top: i32 = (-1);
  if ((atomicLoad(&S_[302688 + n]) == 0)) {
    for (var e: i32 = 0; e < W; e++) {
      var q: i32 = C[0 + ((n * W) + e)];
      if ((q >= 0)) {
        var o: i32 = (q / W);
        var s: i32 = atomicLoad(&S_[295520 + o]);
        if ((s >= 0)) {
          if ((atomicLoad(&S_[304794 + s]) > 0)) {
            var a: i32 = C[0 + (((o * W) + atomicLoad(&S_[304786 + s])) - 1)];
            if ((a >= 0)) {
              if ((((a / W) == n) && ((atomicLoad(&S_[295520 + n]) < 0) || (atomicLoad(&S_[295520 + n]) == s)))) {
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
  atomicStore(&S_[303200 + n], best);
}

@compute @workgroup_size(64) fn rule5_ahead2(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[295520 + n]);
  if ((s >= 0)) {
    if ((atomicLoad(&S_[304794 + s]) > 0)) {
      var q: i32 = C[0 + (((n * W) + atomicLoad(&S_[304786 + s])) - 1)];
      var free: i32 = 0;
      if ((q >= 0)) {
        var m: i32 = (q / W);
        if ((((atomicLoad(&S_[295520 + m]) < 0) || (atomicLoad(&S_[295520 + m]) == s)) && (atomicLoad(&S_[303200 + m]) == (s + 1)))) {
          free = 1;
        }
        var nx: i32 = atomicLoad(&S_[303712 + n]);
        var nn: i32 = (-1);
        if ((nx >= 0)) {
          var q2: i32 = C[0 + (((nx * W) + atomicLoad(&S_[304786 + s])) - 1)];
          if ((q2 >= 0)) {
            nn = (q2 / W);
          }
        }
        if ((free == 1)) {
          atomicStore(&S_[304224 + m], nn);
        }
      }
      if ((free == 0)) {
        atomicStore(&S_[304788 + s], 1);
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_step(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = atomicLoad(&S_[295520 + n]);
  if ((s >= 0)) {
    if (((atomicLoad(&S_[304786 + s]) > 0) && (atomicLoad(&S_[304788 + s]) == 0))) {
      atomicStore(&S_[295520 + n], (-1));
    }
  }
}

@compute @workgroup_size(64) fn rule5_land(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var s: i32 = (atomicLoad(&S_[302688 + n]) - 1);
  if ((s >= 0)) {
    if (((atomicLoad(&S_[304788 + s]) == 0) && (atomicLoad(&S_[304794 + s]) == 0))) {
      atomicStore(&S_[295520 + n], s);
      atomicStore(&S_[295008 + n], 1);
      atomicStore(&S_[303712 + n], atomicLoad(&S_[304224 + n]));
      if ((atomicLoad(&S_[296032 + n]) >= 0)) {
        atomicStore(&S_[300640 + n], 1);
      }
    }
    atomicStore(&S_[302688 + n], 0);
  }
  var s2: i32 = (atomicLoad(&S_[303200 + n]) - 1);
  if ((s2 >= 0)) {
    if (((atomicLoad(&S_[304788 + s2]) == 0) && (atomicLoad(&S_[304794 + s2]) > 0))) {
      atomicStore(&S_[295520 + n], s2);
      atomicStore(&S_[295008 + n], 1);
      atomicStore(&S_[303712 + n], atomicLoad(&S_[304224 + n]));
      if ((atomicLoad(&S_[296032 + n]) >= 0)) {
        atomicStore(&S_[300640 + n], 1);
      }
    }
    atomicStore(&S_[303200 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule5_lose(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  if ((atomicLoad(&S_[300640 + n]) == 1)) {
    var k: i32 = atomicLoad(&S_[296032 + n]);
    var on: i32 = select(0, 1, (k >= 0));
    for (var i: i32 = 0; i < 64; i++) {
      if ((on == 1)) {
        atomicAdd(&S_[301152 + k], atomicLoad(&S_[296544 + n]));
        if (((atomicLoad(&S_[300640 + k]) == 1) || (atomicLoad(&S_[296032 + k]) < 0))) {
          on = 0;
        } else {
          k = atomicLoad(&S_[296032 + k]);
        }
      }
    }
  }
}

@compute @workgroup_size(64) fn rule5_return(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicSub(&S_[296544 + n], atomicLoad(&S_[301152 + n]));
  atomicStore(&S_[301152 + n], 0);
  if ((atomicLoad(&S_[300640 + n]) == 1)) {
    atomicStore(&S_[296032 + n], (-1));
    atomicStore(&S_[300640 + n], 0);
  }
}

@compute @workgroup_size(64) fn rule5_held(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  atomicStore(&S_[299616 + n], 0);
  atomicStore(&S_[300128 + n], 0);
}

@compute @workgroup_size(64) fn rule5_newest(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[296032 + n]);
  if ((k >= 0)) {
    atomicMax(&S_[300128 + k], (atomicLoad(&S_[299104 + n]) + 1));
  }
}

@compute @workgroup_size(64) fn rule5_last(@builtin(global_invocation_id) id: vec3u) {
  let n = i32(id.x + id.y * 4194240u);
  if (n >= P) { return; }
  var k: i32 = atomicLoad(&S_[296032 + n]);
  if ((k >= 0)) {
    if ((atomicLoad(&S_[300128 + k]) == (atomicLoad(&S_[299104 + n]) + 1))) {
      atomicMax(&S_[299616 + k], (n + 1));
    }
  }
}

@compute @workgroup_size(64) fn rule5_moved(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  if ((atomicLoad(&S_[304788 + s]) == 1)) {
    atomicStore(&S_[304784 + s], 1024);
    var reach: i32 = 1;
    for (var d: i32 = 0; d < WAYS; d++) {
      for (var i: i32 = 0; i < 3; i++) {
        reach = max(reach, max(C[24648 + ((d * 3) + i)], (0 - C[24648 + ((d * 3) + i)])));
      }
    }
    for (var i: i32 = 0; i < 3; i++) {
      atomicStore(&S_[304764 + ((s * 3) + i)], max((0 - (1024 * reach)), min((1024 * reach), atomicLoad(&S_[304764 + ((s * 3) + i)]))));
    }
  }
  if (((atomicLoad(&S_[304786 + s]) > 0) && (atomicLoad(&S_[304788 + s]) == 0))) {
    atomicStore(&S_[304782 + s], atomicLoad(&S_[304786 + s]));
    var h: i32 = C[0 + (((atomicLoad(&S_[304798 + s]) * W) + atomicLoad(&S_[304786 + s])) - 1)];
    if ((h >= 0)) {
      atomicStore(&S_[304798 + s], (h / W));
    }
    for (var i: i32 = 0; i < 3; i++) {
      atomicSub(&S_[304764 + ((s * 3) + i)], (1024 * C[24648 + (((atomicLoad(&S_[304786 + s]) - 1) * 3) + i)]));
    }
    if ((atomicLoad(&S_[304794 + s]) > 0)) {
      var d: i32 = (atomicLoad(&S_[304794 + s]) - 1);
      var e: i32 = (atomicLoad(&S_[304786 + s]) - 1);
      var b: i32 = (atomicLoad(&S_[304792 + s]) - 1);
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
      var rx: i32 = (((atomicLoad(&S_[304736 + (s * 3)]) * fb) / 1024) - ((atomicLoad(&S_[304736 + (b * 3)]) * (1024 - fb)) / 1024));
      var ry: i32 = (((atomicLoad(&S_[304736 + ((s * 3) + 1)]) * fb) / 1024) - ((atomicLoad(&S_[304736 + ((b * 3) + 1)]) * (1024 - fb)) / 1024));
      var rz: i32 = (((atomicLoad(&S_[304736 + ((s * 3) + 2)]) * fb) / 1024) - ((atomicLoad(&S_[304736 + ((b * 3) + 2)]) * (1024 - fb)) / 1024));
      var ra: i32 = (((((rx * sx) + (ry * sy)) + (rz * sz)) * 1024) / sl);
      var rc: i32 = (((((rx * tx) + (ry * ty)) + (rz * tz)) * 1024) / tl);
      var rr: i32 = (2 * root((((ra * ra) / 4) + ((rc * rc) / 4))));
      var sg: i32 = select(1, (-1), (rc < 0));
      var dx: i32 = (((((0 - ra) * sx) * 1024) / sl) + (((((sg * rr) - rc) * tx) * 1024) / tl));
      var dy: i32 = (((((0 - ra) * sy) * 1024) / sl) + (((((sg * rr) - rc) * ty) * 1024) / tl));
      var dz: i32 = (((((0 - ra) * sz) * 1024) / sl) + (((((sg * rr) - rc) * tz) * 1024) / tl));
      atomicAdd(&S_[304770 + (s * 3)], dx);
      atomicAdd(&S_[304770 + ((s * 3) + 1)], dy);
      atomicAdd(&S_[304770 + ((s * 3) + 2)], dz);
      if ((C[24772 + b] > 0)) {
        atomicSub(&S_[304770 + (b * 3)], dx);
        atomicSub(&S_[304770 + ((b * 3) + 1)], dy);
        atomicSub(&S_[304770 + ((b * 3) + 2)], dz);
      }
      var av: i32 = (((atomicLoad(&S_[304764 + (s * 3)]) * sx) + (atomicLoad(&S_[304764 + ((s * 3) + 1)]) * sy)) + (atomicLoad(&S_[304764 + ((s * 3) + 2)]) * sz));
      atomicSub(&S_[304764 + (s * 3)], ((av * sx) / ss));
      atomicSub(&S_[304764 + ((s * 3) + 1)], ((av * sy) / ss));
      atomicSub(&S_[304764 + ((s * 3) + 2)], ((av * sz) / ss));
    }
  }
}

@compute @workgroup_size(64) fn rule5_turned(@builtin(global_invocation_id) id: vec3u) {
  let s = i32(id.x + id.y * 4194240u);
  if (s >= S) { return; }
  for (var i: i32 = 0; i < 3; i++) {
    atomicAdd(&S_[304736 + ((s * 3) + i)], atomicLoad(&S_[304770 + ((s * 3) + i)]));
    atomicAdd(&S_[304748 + ((s * 3) + i)], atomicLoad(&S_[304770 + ((s * 3) + i)]));
    atomicStore(&S_[304770 + ((s * 3) + i)], 0);
  }
}
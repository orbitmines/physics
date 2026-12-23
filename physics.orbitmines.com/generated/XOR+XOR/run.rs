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
#![allow(unused, non_snake_case)]
const P: i32 = 108; const W: i32 = 12; const S: i32 = 1; const WAYS: i32 = 12; const SEED: i32 = 1; const TICKS: i32 = 20;
struct World { tick: i32, active: Vec<i32>, polarity: Vec<i32>, charge: Vec<i32>, bounced: Vec<i32>, folds: Vec<i32>, came: Vec<i32>, struck: Vec<i32>, arriving: Vec<i32>, took: Vec<i32>, gave: Vec<i32>, offer: Vec<i32>, arriving_polarity: Vec<i32>, put_polarity: Vec<i32>, wrote_polarity: Vec<i32>, arriving_charge: Vec<i32>, put_charge: Vec<i32>, wrote_charge: Vec<i32>, arriving_bounced: Vec<i32>, put_bounced: Vec<i32>, wrote_bounced: Vec<i32>, there: Vec<i32>, source: Vec<i32>, into: Vec<i32>, density: Vec<i32>, met: Vec<i32>, made: Vec<i32>, made_at: Vec<i32>, grew_n: Vec<i32>, folded_at: Vec<i32>, last: Vec<i32>, newest: Vec<i32>, returning: Vec<i32>, lose: Vec<i32>, best: Vec<i32>, pick: Vec<i32>, landing: Vec<i32>, body_next: Vec<i32>, body_next_new: Vec<i32>, momentum: Vec<i32>, hold_p: Vec<i32>, was_p: Vec<i32>, owed_p: Vec<i32>, room_s: Vec<i32>, advance: Vec<i32>, moved: Vec<i32>, going: Vec<i32>, blocked: Vec<i32>, on: Vec<i32>, body_head: Vec<i32>, body_size: Vec<i32>, gate: Vec<i32>, across: Vec<i32>, opposite: Vec<i32>, unit: Vec<i32>, offset: Vec<i32>, bright: Vec<i32>, mass: Vec<i32>, moves: Vec<i32>, choose_polarity: Vec<i32>, choose_charge: Vec<i32> }

/// Each number is what it differs from the one W before it, and how often that repeats.
fn unpacked(text: &str) -> Vec<i32> {
  let (mut out, w): (Vec<i32>, usize) = (Vec::new(), W as usize);
  let mut xs = text.split(' ').map(|v| v.parse::<i32>().unwrap());
  while let (Some(d), Some(c)) = (xs.next(), xs.next()) { for _ in 0..c { let n = out.len(); let before = if n >= w { out[n - w] } else { 0 }; out.push(d + before); } }
  out
}
/// The same draw for the same tick, rule and place, on any machine: nothing is kept between draws.
fn mix(mut h: u32) -> u32 { h ^= h >> 16; h = h.wrapping_mul(0x85ebca6b); h ^= h >> 13; h = h.wrapping_mul(0xc2b2ae35); h ^ (h >> 16) }
fn rnd(tick: i32, k: i32, i: i32) -> i32 { (mix(mix(mix((SEED as u32).wrapping_add((tick as u32).wrapping_mul(0x9e3779b1))).wrapping_add((k as u32).wrapping_mul(0x85ebca77))) ^ (i as u32).wrapping_mul(0xc2b2ae3d)) >> 1) as i32 }
fn mixed(h: i32, v: i32) -> i32 { (mix(h as u32 ^ (v as u32).wrapping_mul(0x9e3779b1)) >> 1) as i32 }
/// The whole part of a square root.
fn root(x: i32) -> i32 { if x < 2 { return x; } let (mut a, mut b) = (x, x / 2 + 1); while b < a { a = b; b = (a + x / a) / 2; } a }

fn begin(x: &mut World) {
  for s in 0..(S) {
    { let v_ = 0; x.moved[(s) as usize] = v_; }
    { let v_ = 1; x.on[(s) as usize] = v_; }
  }
}

fn rule0(x: &mut World) {
  for r in 0..(P * W) {
    let mut o: i32 = x.across[(r) as usize];
    if (o > r) {
      if ((x.there[((r / W)) as usize] == 1) && (x.there[((o / W)) as usize] == 1)) {
        let mut flip: i32 = (rnd(x.tick, 31, r) % 2);
        let mut a: i32 = (if (flip == 0) { r } else { o });
        let mut b: i32 = (if (flip == 0) { o } else { r });
        if ((x.active[(a) as usize] > 0) && (x.active[(b) as usize] > 0)) {
          if (x.polarity[(a) as usize] == x.polarity[(b) as usize]) {
            { let v_ = 1; x.put_bounced[(a) as usize] += v_; }
            { let v_ = 1; x.wrote_bounced[(a) as usize] += v_; }
            { let v_ = 1; x.put_bounced[(b) as usize] += v_; }
            { let v_ = 1; x.wrote_bounced[(b) as usize] += v_; }
            let mut v0: i32 = x.across[(a) as usize];
            if (v0 >= 0) {
              let mut v1: i32 = (v0 / W);
              if (x.there[(v1) as usize] != 1) {
                { let v_ = 2; x.there[(v1) as usize] = v_; }
              } else {
                { let v_ = 1; x.grew_n[(v1) as usize] += v_; }
                let mut v2: i32 = v1;
                for i in 0..(64) {
                  if (v2 >= 0) {
                    { let v_ = 1; x.density[(v2) as usize] += v_; }
                    v2 = x.into[(v2) as usize];
                  }
                }
              }
            }
          } else {
            { let v_ = 1; x.took[(a) as usize] += v_; }
            { let v_ = 1; x.took[(b) as usize] += v_; }
            let mut v3: i32 = (a / W);
            let mut v4: i32 = (b / W);
            { let v_ = 1; x.folds[(a) as usize] += v_; }
            { let v_ = (x.tick + 1); x.struck[(a) as usize] = v_; }
            { let v_ = 1; x.met[(v3) as usize] += v_; }
            { let v_ = 1; x.met[(v4) as usize] += v_; }
            if ((x.into[(v3) as usize] < 0) && (x.into[(v4) as usize] < 0)) {
              { let v_ = (1 + rnd(x.tick, 30, r)); x.offer[(a) as usize] = v_; }
            }
          }
        }
      }
    }
  }
}

fn rule0_there(x: &mut World) {
  for n in 0..(P) {
    if (x.there[(n) as usize] == 2) {
      { let v_ = 1; x.there[(n) as usize] = v_; }
    }
  }
}

fn rule0_done(x: &mut World) {
  for r in 0..(P * W) {
    if ((x.took[(r) as usize] > 0) || (x.gave[(r) as usize] > 0)) {
      { let v_ = (if (x.took[(r) as usize] > 0) { 0 } else { 1 }); x.active[(r) as usize] = v_; }
      { let v_ = 0; x.took[(r) as usize] = v_; }
      { let v_ = 0; x.gave[(r) as usize] = v_; }
    }
    if (x.wrote_polarity[(r) as usize] > 0) {
      { let v_ = ((-1)).max((1).min(x.put_polarity[(r) as usize])); x.polarity[(r) as usize] = v_; }
      { let v_ = 0; x.put_polarity[(r) as usize] = v_; }
      { let v_ = 0; x.wrote_polarity[(r) as usize] = v_; }
    }
    if (x.wrote_charge[(r) as usize] > 0) {
      { let v_ = ((-1)).max((1).min(x.put_charge[(r) as usize])); x.charge[(r) as usize] = v_; }
      { let v_ = 0; x.put_charge[(r) as usize] = v_; }
      { let v_ = 0; x.wrote_charge[(r) as usize] = v_; }
    }
    if (x.wrote_bounced[(r) as usize] > 0) {
      { let v_ = (0).max((1).min(x.put_bounced[(r) as usize])); x.bounced[(r) as usize] = v_; }
      { let v_ = 0; x.put_bounced[(r) as usize] = v_; }
      { let v_ = 0; x.wrote_bounced[(r) as usize] = v_; }
    }
    if (x.active[(r) as usize] == 0) {
      { let v_ = 0; x.polarity[(r) as usize] = v_; }
    }
    if (x.active[(r) as usize] == 0) {
      { let v_ = 0; x.charge[(r) as usize] = v_; }
    }
    if (x.active[(r) as usize] == 0) {
      { let v_ = 0; x.bounced[(r) as usize] = v_; }
    }
  }
}

fn rule0_coin(x: &mut World) {
  for r in 0..(P * W) {
    if (x.offer[(r) as usize] > 0) {
      let mut u: i32 = (r / W);
      let mut v: i32 = (x.across[(r) as usize] / W);
      if (u != v) {
        { let v_ = (x.best[(u) as usize]).max(x.offer[(r) as usize]); x.best[(u) as usize] = v_; }
        { let v_ = (x.best[(v) as usize]).max(x.offer[(r) as usize]); x.best[(v) as usize] = v_; }
      }
    }
  }
}

fn rule0_pick(x: &mut World) {
  for r in 0..(P * W) {
    if (x.offer[(r) as usize] > 0) {
      let mut u: i32 = (r / W);
      let mut v: i32 = (x.across[(r) as usize] / W);
      if (x.best[(u) as usize] == x.offer[(r) as usize]) {
        { let v_ = (x.pick[(u) as usize]).max((r + 1)); x.pick[(u) as usize] = v_; }
      }
      if (x.best[(v) as usize] == x.offer[(r) as usize]) {
        { let v_ = (x.pick[(v) as usize]).max((r + 1)); x.pick[(v) as usize] = v_; }
      }
    }
  }
}

fn rule0_take(x: &mut World) {
  for n in 0..(P) {
    let mut r: i32 = (x.pick[(n) as usize] - 1);
    if (r >= 0) {
      let mut u: i32 = (r / W);
      let mut v: i32 = (x.across[(r) as usize] / W);
      if (((n == u) && (x.pick[(v) as usize] == (r + 1))) && (u != v)) {
        let mut body: i32 = x.source[(v) as usize];
        let mut free: i32 = 1;
        if (body >= 0) {
          free = 0;
          if (x.source[(u) as usize] != body) {
            let mut dd: i32 = (r - ((r / W) * W));
            { let v_ = x.offset[((dd * 3)) as usize]; x.momentum[((body * 3)) as usize] -= v_; }
            { let v_ = x.offset[(((dd * 3) + 1)) as usize]; x.momentum[(((body * 3) + 1)) as usize] -= v_; }
            { let v_ = x.offset[(((dd * 3) + 2)) as usize]; x.momentum[(((body * 3) + 2)) as usize] -= v_; }
          }
        }
        if (free == 1) {
          { let v_ = (v + 1); x.landing[(n) as usize] = v_; }
        }
      }
    }
  }
}

fn rule0_fold(x: &mut World) {
  for n in 0..(P) {
    let mut v: i32 = (x.landing[(n) as usize] - 1);
    if (v >= 0) {
      { let v_ = n; x.into[(v) as usize] = v_; }
      { let v_ = x.tick; x.folded_at[(v) as usize] = v_; }
      { let v_ = x.density[(v) as usize]; x.density[(n) as usize] += v_; }
      if (x.source[(v) as usize] >= 0) {
        { let v_ = x.source[(v) as usize]; x.source[(n) as usize] = v_; }
        { let v_ = (-1); x.source[(v) as usize] = v_; }
      }
    }
  }
}

fn rule0_clear(x: &mut World) {
  for n in 0..(P) {
    { let v_ = 0; x.best[(n) as usize] = v_; }
    { let v_ = 0; x.pick[(n) as usize] = v_; }
    { let v_ = 0; x.landing[(n) as usize] = v_; }
  }
}

fn rule0_offered(x: &mut World) {
  for r in 0..(P * W) {
    { let v_ = 0; x.offer[(r) as usize] = v_; }
  }
}

fn rule0_held(x: &mut World) {
  for n in 0..(P) {
    { let v_ = 0; x.last[(n) as usize] = v_; }
    { let v_ = 0; x.newest[(n) as usize] = v_; }
  }
}

fn rule0_newest(x: &mut World) {
  for n in 0..(P) {
    let mut k: i32 = x.into[(n) as usize];
    if (k >= 0) {
      { let v_ = (x.newest[(k) as usize]).max((x.folded_at[(n) as usize] + 1)); x.newest[(k) as usize] = v_; }
    }
  }
}

fn rule0_last(x: &mut World) {
  for n in 0..(P) {
    let mut k: i32 = x.into[(n) as usize];
    if (k >= 0) {
      if (x.newest[(k) as usize] == (x.folded_at[(n) as usize] + 1)) {
        { let v_ = (x.last[(k) as usize]).max((n + 1)); x.last[(k) as usize] = v_; }
      }
    }
  }
}

fn rule1(x: &mut World) {
  for r in 0..(P * W) {
    if (x.there[((r / W)) as usize] == 1) {
      if (x.active[(r) as usize] > 0) {
        let mut v0: i32 = (if (x.bounced[(r) as usize] == 1) { 1 } else { 0 });
        let mut v1: i32 = x.opposite[(r) as usize];
        let mut v2: i32 = x.across[(v1) as usize];
        let mut v3: i32 = (if (v2 >= 0) { x.opposite[((v2).max(0)) as usize] } else { (-1) });
        let mut v5: i32 = (r / W);
        let mut v6: i32 = (r - (v5 * W));
        let mut v4: i32 = r;
        if (x.charge[(r) as usize] != 0) {
          let mut v7: i32 = 0;
          let mut v8: i32 = 0;
          let mut v9: i32 = 0;
          for v14 in 0..(W) {
            let mut v13: i32 = ((v5 * W) + v14);
            if ((v14 != v6) && (x.active[(v13) as usize] > 0)) {
              if (0 == 1) {
                v9 = (v9 + (x.polarity[(v13) as usize] * 256));
              } else {
                v7 = (v7 + (x.polarity[(v13) as usize] * x.unit[((v14 * 3)) as usize]));
                v8 = (v8 + (x.polarity[(v13) as usize] * x.unit[(((v14 * 3) + 1)) as usize]));
                v9 = (v9 + (x.polarity[(v13) as usize] * x.unit[(((v14 * 3) + 2)) as usize]));
              }
            }
          }
          let mut v10: i32 = root((((v7 * v7) + (v8 * v8)) + (v9 * v9)));
          if ((rnd(x.tick, 32, r) % 256) < v10) {
            let mut ux: i32 = x.unit[((v6 * 3)) as usize];
            let mut uy: i32 = x.unit[(((v6 * 3) + 1)) as usize];
            let mut uz: i32 = x.unit[(((v6 * 3) + 2)) as usize];
            let mut cx: i32 = (x.charge[(r) as usize] * ((uy * v9) - (uz * v8)));
            let mut cy: i32 = (x.charge[(r) as usize] * ((uz * v7) - (ux * v9)));
            let mut cz: i32 = (x.charge[(r) as usize] * ((ux * v8) - (uy * v7)));
            let mut v11: i32 = (-100000);
            let mut v12: i32 = 0;
            for e2 in 0..(W) {
              let mut ex: i32 = x.unit[((e2 * 3)) as usize];
              let mut ey: i32 = x.unit[(((e2 * 3) + 1)) as usize];
              let mut ez: i32 = x.unit[(((e2 * 3) + 2)) as usize];
              let mut over: i32 = (((ex * cx) + (ey * cy)) + (ez * cz));
              let mut along: i32 = (((ex * ux) + (ey * uy)) + (ez * uz));
              if ((((e2 != v6) && (over > 0)) && (x.across[(((v5 * W) + e2)) as usize] >= 0)) && ((along > v11) || ((along == v11) && (over > v12)))) {
                v11 = along;
                v12 = over;
                v4 = ((v5 * W) + e2);
              }
            }
          }
        }
        let mut v15: i32 = x.across[(v4) as usize];
        let mut v16: i32 = (if (v15 >= 0) { x.opposite[((v15).max(0)) as usize] } else { (-1) });
        let mut v17: i32 = (if (v0 == 1) { v3 } else { v16 });
        if (v17 >= 0) {
          { let v_ = x.active[(r) as usize]; x.arriving[(v17) as usize] += v_; }
          { let v_ = (r + 1); x.came[(v17) as usize] = v_; }
          { let v_ = x.polarity[(r) as usize]; x.arriving_polarity[(v17) as usize] += v_; }
          { let v_ = x.charge[(r) as usize]; x.arriving_charge[(v17) as usize] += v_; }
          let mut v18: i32 = (v17 / W);
          if (x.there[(v18) as usize] != 1) {
            { let v_ = 2; x.there[(v18) as usize] = v_; }
          }
        }
      }
    }
  }
}

fn rule1_there(x: &mut World) {
  for n in 0..(P) {
    if (x.there[(n) as usize] == 2) {
      { let v_ = 1; x.there[(n) as usize] = v_; }
    }
  }
}

fn rule2(x: &mut World) {
  for r in 0..(P * W) {
    if (x.there[((r / W)) as usize] == 1) {
      if (1 == 1) {
        { let v_ = (x.arriving[(r) as usize]).min(1); x.active[(r) as usize] = v_; }
        { let v_ = (if (x.active[(r) as usize] > 0) { ((-1)).max((1).min(x.arriving_polarity[(r) as usize])) } else { 0 }); x.polarity[(r) as usize] = v_; }
        { let v_ = 0; x.arriving_polarity[(r) as usize] = v_; }
        if (x.polarity[(r) as usize] == 0) {
          { let v_ = 0; x.active[(r) as usize] = v_; }
        }
        { let v_ = (if (x.active[(r) as usize] > 0) { ((-1)).max((1).min(x.arriving_charge[(r) as usize])) } else { 0 }); x.charge[(r) as usize] = v_; }
        { let v_ = 0; x.arriving_charge[(r) as usize] = v_; }
        { let v_ = 0; x.bounced[(r) as usize] = v_; }
        { let v_ = 0; x.arriving[(r) as usize] = v_; }
      }
    }
  }
}

fn rule3(x: &mut World) {
  for n in 0..(P) {
    if (x.there[(n) as usize] == 1) {
      let mut v0: i32 = 0;
      for v1 in 0..(W) {
        let mut v2: i32 = ((n * W) + v1);
        v0 = (v0 + x.active[(v2) as usize]);
      }
      if ((x.source[(n) as usize] < 0) && (v0 == 0)) {
        let mut v3: i32 = (-1);
        let mut v4: i32 = (1 + 1);
        let mut v5: i32 = (rnd(x.tick, 64, n) % (1).max(v4));
        let mut v6: i32 = v3;
        if (v5 < 1) {
          v6 = 1;
        }
        let mut v7: i32 = v6;
        for v8 in 0..(W) {
          let mut v9: i32 = ((n * W) + v8);
          { let v_ = 0; x.folds[(v9) as usize] = v_; }
        }
        let mut v10: i32 = (if (x.into[(n) as usize] < 0) { (x.last[(n) as usize] - 1) } else { n });
        if (v10 >= 0) {
          { let v_ = 1; x.returning[(v10) as usize] = v_; }
        } else {
          let mut v11: i32 = (-1);
          for v12 in 0..(W) {
            let mut v13: i32 = ((n * W) + v12);
            let mut v14: i32 = x.across[(v13) as usize];
            if ((v11 < 0) && (v14 >= 0)) {
              let mut v15: i32 = (v14 / W);
              if (x.there[(v15) as usize] != 1) {
                v11 = v15;
              }
            }
          }
          if (v11 >= 0) {
            { let v_ = 2; x.there[(v11) as usize] = v_; }
          } else {
            { let v_ = 1; x.density[(n) as usize] += v_; }
          }
        }
        { let v_ = 1; x.made[(n) as usize] += v_; }
        { let v_ = (x.tick + 1); x.made_at[(n) as usize] = v_; }
        for v16 in 0..(W) {
          let mut v17: i32 = ((n * W) + v16);
          { let v_ = 1; x.gave[(v17) as usize] += v_; }
        }
        for v18 in 0..(W) {
          let mut v19: i32 = ((n * W) + v18);
          { let v_ = v7; x.put_polarity[(v19) as usize] += v_; }
          { let v_ = 1; x.wrote_polarity[(v19) as usize] += v_; }
        }
      }
    }
  }
}

fn rule3_there(x: &mut World) {
  for n in 0..(P) {
    if (x.there[(n) as usize] == 2) {
      { let v_ = 1; x.there[(n) as usize] = v_; }
    }
  }
}

fn rule3_done(x: &mut World) {
  for r in 0..(P * W) {
    if ((x.took[(r) as usize] > 0) || (x.gave[(r) as usize] > 0)) {
      { let v_ = (if (x.took[(r) as usize] > 0) { 0 } else { 1 }); x.active[(r) as usize] = v_; }
      { let v_ = 0; x.took[(r) as usize] = v_; }
      { let v_ = 0; x.gave[(r) as usize] = v_; }
    }
    if (x.wrote_polarity[(r) as usize] > 0) {
      { let v_ = ((-1)).max((1).min(x.put_polarity[(r) as usize])); x.polarity[(r) as usize] = v_; }
      { let v_ = 0; x.put_polarity[(r) as usize] = v_; }
      { let v_ = 0; x.wrote_polarity[(r) as usize] = v_; }
    }
    if (x.wrote_charge[(r) as usize] > 0) {
      { let v_ = ((-1)).max((1).min(x.put_charge[(r) as usize])); x.charge[(r) as usize] = v_; }
      { let v_ = 0; x.put_charge[(r) as usize] = v_; }
      { let v_ = 0; x.wrote_charge[(r) as usize] = v_; }
    }
    if (x.wrote_bounced[(r) as usize] > 0) {
      { let v_ = (0).max((1).min(x.put_bounced[(r) as usize])); x.bounced[(r) as usize] = v_; }
      { let v_ = 0; x.put_bounced[(r) as usize] = v_; }
      { let v_ = 0; x.wrote_bounced[(r) as usize] = v_; }
    }
    if (x.active[(r) as usize] == 0) {
      { let v_ = 0; x.polarity[(r) as usize] = v_; }
    }
    if (x.active[(r) as usize] == 0) {
      { let v_ = 0; x.charge[(r) as usize] = v_; }
    }
    if (x.active[(r) as usize] == 0) {
      { let v_ = 0; x.bounced[(r) as usize] = v_; }
    }
  }
}

fn rule3_lose(x: &mut World) {
  for n in 0..(P) {
    if (x.returning[(n) as usize] == 1) {
      let mut k: i32 = x.into[(n) as usize];
      let mut on: i32 = (if (k >= 0) { 1 } else { 0 });
      for i in 0..(64) {
        if (on == 1) {
          { let v_ = x.density[(n) as usize]; x.lose[(k) as usize] += v_; }
          if ((x.returning[(k) as usize] == 1) || (x.into[(k) as usize] < 0)) {
            on = 0;
          } else {
            k = x.into[(k) as usize];
          }
        }
      }
    }
  }
}

fn rule3_return(x: &mut World) {
  for n in 0..(P) {
    { let v_ = x.lose[(n) as usize]; x.density[(n) as usize] -= v_; }
    { let v_ = 0; x.lose[(n) as usize] = v_; }
    if (x.returning[(n) as usize] == 1) {
      { let v_ = (-1); x.into[(n) as usize] = v_; }
      { let v_ = 0; x.returning[(n) as usize] = v_; }
    }
  }
}

fn rule3_held(x: &mut World) {
  for n in 0..(P) {
    { let v_ = 0; x.last[(n) as usize] = v_; }
    { let v_ = 0; x.newest[(n) as usize] = v_; }
  }
}

fn rule3_newest(x: &mut World) {
  for n in 0..(P) {
    let mut k: i32 = x.into[(n) as usize];
    if (k >= 0) {
      { let v_ = (x.newest[(k) as usize]).max((x.folded_at[(n) as usize] + 1)); x.newest[(k) as usize] = v_; }
    }
  }
}

fn rule3_last(x: &mut World) {
  for n in 0..(P) {
    let mut k: i32 = x.into[(n) as usize];
    if (k >= 0) {
      if (x.newest[(k) as usize] == (x.folded_at[(n) as usize] + 1)) {
        { let v_ = (x.last[(k) as usize]).max((n + 1)); x.last[(k) as usize] = v_; }
      }
    }
  }
}

fn rule4(x: &mut World) {
  for r in 0..(P * W) {
    if (x.there[((r / W)) as usize] == 1) {
      let mut v0: i32 = (r / W);
      let mut v1: i32 = x.source[(v0) as usize];
      let mut v2: i32 = 0;
      if (v1 >= 0) {
        if ((((x.on[(v1) as usize] > 0) && (x.moved[(v1) as usize] == 0)) && (x.gate[((((v1 * W) + r) - (v0 * W))) as usize] > 0)) && (rnd(x.tick, 80, r) < x.bright[((((v1 * W) + r) - (v0 * W))) as usize])) {
          v2 = 1;
        }
      }
      if (v2 == 1) {
        let mut v3: i32 = x.across[(r) as usize];
        let mut v4: i32 = (if (v3 >= 0) { x.opposite[((v3).max(0)) as usize] } else { (-1) });
        if (v4 >= 0) {
          { let v_ = 1; x.gave[(v4) as usize] += v_; }
        }
        let mut v5: i32 = x.across[(r) as usize];
        let mut v6: i32 = (if (v5 >= 0) { x.opposite[((v5).max(0)) as usize] } else { (-1) });
        let mut v7: i32 = (r / W);
        let mut v8: i32 = x.source[(v7) as usize];
        let mut v9: i32 = (if (v8 >= 0) { x.choose_polarity[((((v8).max(0) * W) + (r - ((r / W) * W)))) as usize] } else { 0 });
        if (v6 >= 0) {
          { let v_ = v9; x.put_polarity[(v6) as usize] += v_; }
          { let v_ = 1; x.wrote_polarity[(v6) as usize] += v_; }
        }
        let mut v10: i32 = x.across[(r) as usize];
        let mut v11: i32 = (if (v10 >= 0) { x.opposite[((v10).max(0)) as usize] } else { (-1) });
        let mut v12: i32 = (r / W);
        let mut v13: i32 = x.source[(v12) as usize];
        let mut v14: i32 = (if (v13 >= 0) { x.choose_charge[((((v13).max(0) * W) + (r - ((r / W) * W)))) as usize] } else { 0 });
        if (v11 >= 0) {
          { let v_ = v14; x.put_charge[(v11) as usize] += v_; }
          { let v_ = 1; x.wrote_charge[(v11) as usize] += v_; }
        }
      }
    }
  }
}

fn rule4_done(x: &mut World) {
  for r in 0..(P * W) {
    if ((x.took[(r) as usize] > 0) || (x.gave[(r) as usize] > 0)) {
      { let v_ = (if (x.took[(r) as usize] > 0) { 0 } else { 1 }); x.active[(r) as usize] = v_; }
      { let v_ = 0; x.took[(r) as usize] = v_; }
      { let v_ = 0; x.gave[(r) as usize] = v_; }
    }
    if (x.wrote_polarity[(r) as usize] > 0) {
      { let v_ = ((-1)).max((1).min(x.put_polarity[(r) as usize])); x.polarity[(r) as usize] = v_; }
      { let v_ = 0; x.put_polarity[(r) as usize] = v_; }
      { let v_ = 0; x.wrote_polarity[(r) as usize] = v_; }
    }
    if (x.wrote_charge[(r) as usize] > 0) {
      { let v_ = ((-1)).max((1).min(x.put_charge[(r) as usize])); x.charge[(r) as usize] = v_; }
      { let v_ = 0; x.put_charge[(r) as usize] = v_; }
      { let v_ = 0; x.wrote_charge[(r) as usize] = v_; }
    }
    if (x.wrote_bounced[(r) as usize] > 0) {
      { let v_ = (0).max((1).min(x.put_bounced[(r) as usize])); x.bounced[(r) as usize] = v_; }
      { let v_ = 0; x.put_bounced[(r) as usize] = v_; }
      { let v_ = 0; x.wrote_bounced[(r) as usize] = v_; }
    }
    if (x.active[(r) as usize] == 0) {
      { let v_ = 0; x.polarity[(r) as usize] = v_; }
    }
    if (x.active[(r) as usize] == 0) {
      { let v_ = 0; x.charge[(r) as usize] = v_; }
    }
    if (x.active[(r) as usize] == 0) {
      { let v_ = 0; x.bounced[(r) as usize] = v_; }
    }
  }
}

fn rule5(x: &mut World) {
  for s in 0..(S) {
    { let v_ = 0; x.going[(s) as usize] = v_; }
    { let v_ = 0; x.blocked[(s) as usize] = v_; }
    let mut k: i32 = x.body_head[(s) as usize];
    let mut seen: i32 = 0;
    let mut fired: i32 = 0;
    let mut grew: i32 = 0;
    for i in 0..(x.body_size[(s) as usize]) {
      if (k >= 0) {
        for d in 0..(W) {
          let mut o: i32 = x.across[(((k * W) + d)) as usize];
          if (o >= 0) {
            let mut q: i32 = (o / W);
            if (x.source[(q) as usize] != s) {
              seen = (seen + 1);
              if (x.made_at[(q) as usize] == (x.tick + 1)) {
                fired = (fired + 1);
              }
              grew = (grew + x.grew_n[(q) as usize]);
            }
          }
        }
        k = x.body_next[(k) as usize];
      }
    }
    { let v_ = ((x.room_s[((s * 2)) as usize] - (x.room_s[((s * 2)) as usize] / 256)) + ((fired * 4096) / (1).max(seen))); x.room_s[((s * 2)) as usize] = v_; }
    { let v_ = ((x.room_s[(((s * 2) + 1)) as usize] - (x.room_s[(((s * 2) + 1)) as usize] / 256)) + ((grew * 4096) / (1).max(seen))); x.room_s[(((s * 2) + 1)) as usize] = v_; }
    let mut a0: i32 = (((x.room_s[((s * 2)) as usize] / 256) * (x.room_s[(((s * 2) + 1)) as usize] / 256)) / (4096 * 3));
    for i in 0..(3) {
      let mut kick: i32 = (x.momentum[(((s * 3) + i)) as usize] - x.was_p[(((s * 3) + i)) as usize]);
      { let v_ = ((x.hold_p[(((s * 3) + i)) as usize] - (x.hold_p[(((s * 3) + i)) as usize] / 256)) + (((-64)).max((64).min(kick)) * 4096)); x.hold_p[(((s * 3) + i)) as usize] = v_; }
    }
    let mut hx: i32 = ((-26000)).max((26000).min((x.hold_p[((s * 3)) as usize] / 256)));
    let mut hy: i32 = ((-26000)).max((26000).min((x.hold_p[(((s * 3) + 1)) as usize] / 256)));
    let mut hz: i32 = ((-26000)).max((26000).min((x.hold_p[(((s * 3) + 2)) as usize] / 256)));
    let mut g: i32 = root((((hx * hx) + (hy * hy)) + (hz * hz)));
    let mut nu: i32 = 0;
    if (g > 0) {
      let mut r: i32 = (500000).min((((a0 * 4096) / g) * (1).max(x.mass[(s) as usize])));
      nu = (root((4096 * (1024 + r))) - 2048);
    }
    for i in 0..(3) {
      let mut h: i32 = ((-26000)).max((26000).min((x.hold_p[(((s * 3) + i)) as usize] / 256)));
      { let v_ = ((nu * h) / 4096); x.owed_p[(((s * 3) + i)) as usize] += v_; }
      let mut whole: i32 = 0;
      if (x.owed_p[(((s * 3) + i)) as usize] >= 4096) {
        whole = (x.owed_p[(((s * 3) + i)) as usize] / 4096);
      }
      if (x.owed_p[(((s * 3) + i)) as usize] <= (-4096)) {
        whole = (0 - ((0 - x.owed_p[(((s * 3) + i)) as usize]) / 4096));
      }
      { let v_ = whole; x.momentum[(((s * 3) + i)) as usize] += v_; }
      { let v_ = (whole * 4096); x.owed_p[(((s * 3) + i)) as usize] -= v_; }
      { let v_ = x.momentum[(((s * 3) + i)) as usize]; x.was_p[(((s * 3) + i)) as usize] = v_; }
    }
    if (x.moves[(s) as usize] > 0) {
      let mut px: i32 = x.momentum[((s * 3)) as usize];
      let mut py: i32 = x.momentum[(((s * 3) + 1)) as usize];
      let mut pz: i32 = x.momentum[(((s * 3) + 2)) as usize];
      let mut most: i32 = ((x.mass[(s) as usize]).max((px).max((0 - px)))).max(((py).max((0 - py))).max((pz).max((0 - pz))));
      let mut fine: i32 = (1).max((20000 / (1).max(most)));
      let mut m: i32 = (x.mass[(s) as usize] * fine);
      px = (px * fine);
      py = (py * fine);
      pz = (pz * fine);
      let mut size: i32 = (1).max(root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))));
      { let v_ = ((px * 1024) / size); x.advance[((s * 3)) as usize] += v_; }
      { let v_ = ((py * 1024) / size); x.advance[(((s * 3) + 1)) as usize] += v_; }
      { let v_ = ((pz * 1024) / size); x.advance[(((s * 3) + 2)) as usize] += v_; }
      most = 0;
      for d in 0..(WAYS) {
        let mut along: i32 = (((x.advance[((s * 3)) as usize] * x.offset[((d * 3)) as usize]) + (x.advance[(((s * 3) + 1)) as usize] * x.offset[(((d * 3) + 1)) as usize])) + (x.advance[(((s * 3) + 2)) as usize] * x.offset[(((d * 3) + 2)) as usize]));
        if ((along > most) && (along >= (1024 * (((x.offset[((d * 3)) as usize] * x.offset[((d * 3)) as usize]) + (x.offset[(((d * 3) + 1)) as usize] * x.offset[(((d * 3) + 1)) as usize])) + (x.offset[(((d * 3) + 2)) as usize] * x.offset[(((d * 3) + 2)) as usize]))))) {
          most = along;
          { let v_ = (d + 1); x.going[(s) as usize] = v_; }
        }
      }
    }
  }
}

fn rule5_room(x: &mut World) {
  for n in 0..(P) {
    { let v_ = 0; x.grew_n[(n) as usize] = v_; }
  }
}

fn rule5_claim(x: &mut World) {
  for n in 0..(P) {
    let mut best: i32 = 0;
    for e in 0..(W) {
      let mut q: i32 = x.across[(((n * W) + e)) as usize];
      if (q >= 0) {
        let mut o: i32 = (q / W);
        let mut s: i32 = x.source[(o) as usize];
        if (s >= 0) {
          if (x.going[(s) as usize] > 0) {
            let mut a: i32 = x.across[((((o * W) + x.going[(s) as usize]) - 1)) as usize];
            if (a >= 0) {
              if ((a / W) == n) {
                best = (best).max((s + 1));
              }
            }
          }
        }
      }
    }
    { let v_ = best; x.landing[(n) as usize] = v_; }
  }
}

fn rule5_ahead(x: &mut World) {
  for n in 0..(P) {
    let mut s: i32 = x.source[(n) as usize];
    if (s >= 0) {
      if (x.going[(s) as usize] > 0) {
        let mut q: i32 = x.across[((((n * W) + x.going[(s) as usize]) - 1)) as usize];
        let mut free: i32 = 0;
        if (q >= 0) {
          let mut m: i32 = (q / W);
          if (((x.source[(m) as usize] < 0) || (x.source[(m) as usize] == s)) && (x.landing[(m) as usize] == (s + 1))) {
            free = 1;
          }
          let mut nx: i32 = x.body_next[(n) as usize];
          let mut nn: i32 = (-1);
          if (nx >= 0) {
            let mut q2: i32 = x.across[((((nx * W) + x.going[(s) as usize]) - 1)) as usize];
            if (q2 >= 0) {
              nn = (q2 / W);
            }
          }
          if (free == 1) {
            { let v_ = nn; x.body_next_new[(m) as usize] = v_; }
          }
        }
        if (free == 0) {
          { let v_ = 1; x.blocked[(s) as usize] = v_; }
        }
      }
    }
  }
}

fn rule5_step(x: &mut World) {
  for n in 0..(P) {
    let mut s: i32 = x.source[(n) as usize];
    if (s >= 0) {
      if ((x.going[(s) as usize] > 0) && (x.blocked[(s) as usize] == 0)) {
        { let v_ = (-1); x.source[(n) as usize] = v_; }
      }
    }
  }
}

fn rule5_land(x: &mut World) {
  for n in 0..(P) {
    let mut s: i32 = (x.landing[(n) as usize] - 1);
    if (s >= 0) {
      if (x.blocked[(s) as usize] == 0) {
        { let v_ = s; x.source[(n) as usize] = v_; }
        { let v_ = 1; x.there[(n) as usize] = v_; }
        { let v_ = x.body_next_new[(n) as usize]; x.body_next[(n) as usize] = v_; }
        if (x.into[(n) as usize] >= 0) {
          { let v_ = 1; x.returning[(n) as usize] = v_; }
        }
      }
      { let v_ = 0; x.landing[(n) as usize] = v_; }
    }
  }
}

fn rule5_lose(x: &mut World) {
  for n in 0..(P) {
    if (x.returning[(n) as usize] == 1) {
      let mut k: i32 = x.into[(n) as usize];
      let mut on: i32 = (if (k >= 0) { 1 } else { 0 });
      for i in 0..(64) {
        if (on == 1) {
          { let v_ = x.density[(n) as usize]; x.lose[(k) as usize] += v_; }
          if ((x.returning[(k) as usize] == 1) || (x.into[(k) as usize] < 0)) {
            on = 0;
          } else {
            k = x.into[(k) as usize];
          }
        }
      }
    }
  }
}

fn rule5_return(x: &mut World) {
  for n in 0..(P) {
    { let v_ = x.lose[(n) as usize]; x.density[(n) as usize] -= v_; }
    { let v_ = 0; x.lose[(n) as usize] = v_; }
    if (x.returning[(n) as usize] == 1) {
      { let v_ = (-1); x.into[(n) as usize] = v_; }
      { let v_ = 0; x.returning[(n) as usize] = v_; }
    }
  }
}

fn rule5_held(x: &mut World) {
  for n in 0..(P) {
    { let v_ = 0; x.last[(n) as usize] = v_; }
    { let v_ = 0; x.newest[(n) as usize] = v_; }
  }
}

fn rule5_newest(x: &mut World) {
  for n in 0..(P) {
    let mut k: i32 = x.into[(n) as usize];
    if (k >= 0) {
      { let v_ = (x.newest[(k) as usize]).max((x.folded_at[(n) as usize] + 1)); x.newest[(k) as usize] = v_; }
    }
  }
}

fn rule5_last(x: &mut World) {
  for n in 0..(P) {
    let mut k: i32 = x.into[(n) as usize];
    if (k >= 0) {
      if (x.newest[(k) as usize] == (x.folded_at[(n) as usize] + 1)) {
        { let v_ = (x.last[(k) as usize]).max((n + 1)); x.last[(k) as usize] = v_; }
      }
    }
  }
}

fn rule5_moved(x: &mut World) {
  for s in 0..(S) {
    if ((x.going[(s) as usize] > 0) && (x.blocked[(s) as usize] == 0)) {
      { let v_ = x.going[(s) as usize]; x.moved[(s) as usize] = v_; }
      let mut h: i32 = x.across[((((x.body_head[(s) as usize] * W) + x.going[(s) as usize]) - 1)) as usize];
      if (h >= 0) {
        { let v_ = (h / W); x.body_head[(s) as usize] = v_; }
      }
      for i in 0..(3) {
        { let v_ = (1024 * x.offset[((((x.going[(s) as usize] - 1) * 3) + i)) as usize]); x.advance[(((s * 3) + i)) as usize] -= v_; }
      }
    }
  }
}

fn main() {
  let mut x = World { tick: 0, active: unpacked("1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 1 2 0 1 -1 1 0 8 -1 3 0 4 1 1 0 3 1 1 0 1 1 1 0 5 -1 1 0 3 -1 1 0 4 1 1 0 2 1 3 -1 1 0 2 -1 1 0 1 1 1 -1 1 0 2 -1 1 0 2 1 1 0 6 1 1 0 3 -1 2 1 1 0 2 1 1 -1 1 0 1 -1 1 0 5 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 2 1 1 0 3 -1 1 0 2 1 1 0 2 -1 1 0 3 -1 2 0 3 -1 1 0 3 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 5 1 1 -1 1 0 1 1 1 -1 1 0 1 -1 1 0 1 1 1 0 3 -1 1 0 1 -1 2 0 3 1 1 -1 1 1 1 0 1 1 1 0 3 1 4 -1 1 0 1 -1 1 0 1 -1 1 0 2 1 1 -1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 5 1 1 0 7 1 2 0 2 -1 1 0 4 1 1 0 1 1 1 -1 2 1 1 0 6 -1 1 0 1 -1 1 0 2 -1 2 0 2 1 1 0 11 -1 1 0 7 1 1 0 4 1 1 0 1 1 1 0 4 -1 1 0 2 1 2 0 1 1 1 0 8 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 1 1 -1 1 0 3 -1 1 0 4 1 1 0 1 -1 1 1 2 0 5 1 1 0 1 -1 2 0 1 -1 2 0 1 1 1 0 9 1 1 0 1 -1 1 1 2 0 1 -1 1 0 5 -1 1 0 2 -1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 1 1 1 0 1 -1 2 0 3 1 2 0 2 1 1 0 1 -1 1 0 2 1 1 0 2 -1 1 0 2 1 1 -1 2 0 3 -1 1 0 2 1 1 0 1 1 1 0 4 1 1 0 5 -1 3 0 3 -1 1 0 4 -1 1 1 2 0 4 1 2 0 1 1 2 0 1 -1 2 1 4 -1 2 0 1 -1 2 1 1 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 1 1 0 2 -1 1 0 4 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 0 3 1 3 0 2 -1 2 1 1 0 4 -1 3 0 1 1 1 0 1 1 1 -1 1 0 2 1 1 0 3 1 1 0 1 -1 1 0 4 1 1 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 1 1 0 5 1 2 0 1 -1 1 0 2 -1 1 0 5 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1"), polarity: unpacked("1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 -1 2 -2 1 -1 1 0 6 -2 1 0 1 1 3 0 4 -1 1 0 3 -1 1 0 1 -1 1 0 5 1 1 0 3 1 1 0 4 -1 1 0 2 -1 3 1 1 0 2 1 1 0 1 -1 1 1 1 0 2 1 1 0 2 -1 1 0 6 -1 1 0 3 1 3 0 2 1 2 0 1 1 1 0 2 2 1 0 2 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 1 -2 1 -1 1 0 1 -2 2 -1 1 0 2 -1 1 0 2 -1 1 0 3 1 2 0 3 1 1 0 3 1 2 0 3 -1 2 0 1 -1 1 0 1 -1 1 0 5 -1 1 1 1 0 1 -1 1 1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 1 1 2 0 3 -1 1 1 1 -1 1 0 1 -1 1 0 3 -1 4 1 1 0 1 1 1 0 1 1 1 0 2 1 2 2 1 1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 4 -2 1 -1 1 0 7 -1 2 0 2 1 1 0 4 -1 1 0 1 -1 1 1 2 -1 1 0 6 1 1 0 1 1 1 0 2 1 2 0 2 -1 1 0 11 1 1 0 7 -1 1 0 4 -1 1 0 1 -1 1 0 4 1 1 0 2 1 2 2 1 1 1 2 1 0 7 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 -1 2 0 3 -1 1 0 4 -1 1 -2 1 1 1 -1 2 0 5 -1 1 0 1 1 2 0 1 1 2 0 1 -1 1 0 9 -1 1 0 1 1 1 -1 2 0 1 1 1 0 5 1 1 0 2 1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 2 -2 1 -1 2 0 3 -1 2 0 2 -1 1 0 1 1 1 0 2 -1 1 0 2 1 1 0 2 -1 1 1 2 0 3 1 1 0 2 -1 1 0 1 -1 1 0 4 -1 1 0 5 1 3 0 3 1 1 0 4 1 1 -1 2 0 4 -1 2 0 1 -1 2 0 1 1 8 0 1 1 3 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 -1 1 -2 1 0 1 -1 1 -2 1 0 3 -1 1 0 3 1 1 0 1 -1 1 0 1 1 1 0 3 -1 3 0 2 1 2 -1 1 0 4 1 3 0 1 -1 1 0 1 -1 1 1 1 0 2 -1 1 0 3 -1 1 0 1 1 1 0 4 -1 1 1 1 0 3 1 1 0 1 -1 1 0 1 1 1 -1 1 0 5 1 2 0 1 1 1 0 2 1 1 0 1 2 1 0 3 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1"), charge: unpacked("1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 1 2 0 1 -1 1 0 8 -1 3 0 4 1 1 0 3 1 1 0 1 1 1 0 5 -1 1 0 3 -1 1 0 4 1 1 0 2 1 3 -1 1 0 2 -1 1 0 1 1 1 -1 1 0 2 -1 1 0 2 1 1 0 6 1 1 0 3 -1 2 1 1 0 2 1 1 -1 1 0 1 -1 1 0 5 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 2 1 1 0 3 -1 1 0 2 1 1 0 2 -1 1 0 3 -1 2 0 3 -1 1 0 3 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 5 1 1 -1 1 0 1 1 1 -1 1 0 1 -1 1 0 1 1 1 0 3 -1 1 0 1 -1 2 0 3 1 1 -1 1 1 1 0 1 1 1 0 3 1 4 -1 1 0 1 -1 1 0 1 -1 1 0 2 1 1 -1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 5 1 1 0 7 1 2 0 2 -1 1 0 4 1 1 0 1 1 1 -1 2 1 1 0 6 -1 1 0 1 -1 1 0 2 -1 2 0 2 1 1 0 11 -1 1 0 7 1 1 0 4 1 1 0 1 1 1 0 4 -1 1 0 2 1 2 0 1 1 1 0 8 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 1 1 -1 1 0 3 -1 1 0 4 1 1 0 1 -1 1 1 2 0 5 1 1 0 1 -1 2 0 1 -1 2 0 1 1 1 0 9 1 1 0 1 -1 1 1 2 0 1 -1 1 0 5 -1 1 0 2 -1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 1 1 1 0 1 -1 2 0 3 1 2 0 2 1 1 0 1 -1 1 0 2 1 1 0 2 -1 1 0 2 1 1 -1 2 0 3 -1 1 0 2 1 1 0 1 1 1 0 4 1 1 0 5 -1 3 0 3 -1 1 0 4 -1 1 1 2 0 4 1 2 0 1 1 2 0 1 -1 2 1 4 -1 2 0 1 -1 2 1 1 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 1 1 0 2 -1 1 0 4 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 0 3 1 3 0 2 -1 2 1 1 0 4 -1 3 0 1 1 1 0 1 1 1 -1 1 0 2 1 1 0 3 1 1 0 1 -1 1 0 4 1 1 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 1 1 0 5 1 2 0 1 -1 1 0 2 -1 1 0 5 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1"), bounced: vec![0; 1296], folds: vec![0; 1296], came: vec![0; 1296], struck: vec![0; 1296], arriving: vec![0; 1296], took: vec![0; 1296], gave: vec![0; 1296], offer: vec![0; 1296], arriving_polarity: vec![0; 1296], put_polarity: vec![0; 1296], wrote_polarity: vec![0; 1296], arriving_charge: vec![0; 1296], put_charge: vec![0; 1296], wrote_charge: vec![0; 1296], arriving_bounced: vec![0; 1296], put_bounced: vec![0; 1296], wrote_bounced: vec![0; 1296], there: unpacked("1 12 0 96"), source: unpacked("-1 12 0 31 1 1 0 2 1 2 0 1 1 1 0 5 -1 1 0 2 -1 2 0 2 1 1 0 1 1 1 0 2 1 2 0 4 -1 2 0 1 -1 1 0 3 -1 1 0 1 1 2 0 1 1 1 0 5 -1 1 0 2 -1 2 0 1 -1 1 0 10"), into: unpacked("-1 12 0 96"), density: unpacked("1 12 0 96"), met: vec![0; 108], made: vec![0; 108], made_at: vec![0; 108], grew_n: vec![0; 108], folded_at: vec![0; 108], last: vec![0; 108], newest: vec![0; 108], returning: vec![0; 108], lose: vec![0; 108], best: vec![0; 108], pick: vec![0; 108], landing: vec![0; 108], body_next: unpacked("-1 12 0 31 47 1 0 2 48 1 50 1 0 1 62 1 0 5 -47 1 0 2 -48 1 -50 1 0 1 1 1 65 1 0 1 68 1 0 2 69 1 80 1 0 4 -63 1 -65 1 0 1 -68 1 0 2 14 1 -80 1 0 1 84 1 86 1 0 7 -83 1 0 2 -84 1 -86 1 0 12"), body_next_new: vec![0; 108], momentum: vec![0; 3], hold_p: vec![0; 3], was_p: vec![0; 3], owed_p: vec![0; 3], room_s: vec![0; 2], advance: vec![0; 3], moved: vec![0; 1], going: vec![0; 1], blocked: vec![0; 1], on: vec![0; 1], body_head: unpacked("43 1"), body_size: unpacked("13 1"), gate: unpacked("1 12"), across: unpacked("191 1 1090 1 225 1 44 1 1267 1 402 1 1121 1 256 1 195 1 1094 1 229 1 48 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 -1248 1 48 1 264 1 -1068 1 228 1 -1068 1 228 2 -1284 1 12 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 2 264 1 228 5 12 2 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 1 -1248 1 264 1 228 1 -1068 1 228 1 -1068 1 228 1 12 1 -1284 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4"), opposite: unpacked("11 1 10 1 9 1 8 1 7 1 6 1 5 1 4 1 3 1 2 1 1 1 0 1 12 1284"), unit: unpacked("-181 2 0 1 -181 1 0 1 -181 2 0 1 181 1 -181 1 181 1 0 1 181 1 0 1 -181 1 181 1 -181 1 362 1 181 2 -362 1 181 1 0 1 181 2 0 1 181 3 -362 1 181 1 -181 1 362 1 181 1 0 1 -181 1"), offset: unpacked("-1 2 0 1 -1 1 0 1 -1 2 0 1 1 1 -1 1 1 1 0 1 1 1 0 1 -1 1 1 1 -1 1 2 1 1 2 -2 1 1 1 0 1 1 2 0 1 1 3 -2 1 1 1 -1 1 2 1 1 1 0 1 -1 1"), bright: unpacked("1073741824 12"), mass: unpacked("42 1"), moves: vec![0; 1], choose_polarity: unpacked("1 1 -1 1 1 2 -1 1 1 1 -1 1 1 2 -1 1 1 2"), choose_charge: unpacked("1 12") };
  while x.tick < TICKS {
    begin(&mut x);
    rule0(&mut x);
    rule0_there(&mut x);
    rule0_done(&mut x);
    rule0_coin(&mut x);
    rule0_pick(&mut x);
    rule0_take(&mut x);
    rule0_fold(&mut x);
    rule0_clear(&mut x);
    rule0_offered(&mut x);
    rule0_held(&mut x);
    rule0_newest(&mut x);
    rule0_last(&mut x);
    rule1(&mut x);
    rule1_there(&mut x);
    rule2(&mut x);
    rule3(&mut x);
    rule3_there(&mut x);
    rule3_done(&mut x);
    rule3_lose(&mut x);
    rule3_return(&mut x);
    rule3_held(&mut x);
    rule3_newest(&mut x);
    rule3_last(&mut x);
    rule4(&mut x);
    rule4_done(&mut x);
    rule5(&mut x);
    rule5_room(&mut x);
    rule5_claim(&mut x);
    rule5_ahead(&mut x);
    rule5_step(&mut x);
    rule5_land(&mut x);
    rule5_lose(&mut x);
    rule5_return(&mut x);
    rule5_held(&mut x);
    rule5_newest(&mut x);
    rule5_last(&mut x);
    rule5_moved(&mut x);
    x.tick += 1;
  }
  let mut hash = 0;
  for list in [&x.active, &x.folds, &x.into, &x.source] { for v in list.iter() { hash = mixed(hash, *v); } }
  println!("{{\"ticks\":{},\"hash\":{},\"active\":{},\"folds\":{},\"met\":{},\"made\":{}}}", TICKS, hash, x.active.iter().map(|v| *v as i64).sum::<i64>(), x.folds.iter().map(|v| *v as i64).sum::<i64>(), x.met.iter().map(|v| *v as i64).sum::<i64>(), x.made.iter().map(|v| *v as i64).sum::<i64>());
}

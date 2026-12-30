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
#![allow(unused, non_snake_case)]
const P: i32 = 108; const W: i32 = 12; const S: i32 = 1; const WAYS: i32 = 12; const FINE: i32 = 1; const SEED: i32 = 1; const TICKS: i32 = 20;
struct World { tick: i32, active: Vec<i32>, polarity: Vec<i32>, charge: Vec<i32>, bounced: Vec<i32>, trade_of: Vec<i32>, folds: Vec<i32>, came: Vec<i32>, struck: Vec<i32>, arriving: Vec<i32>, took: Vec<i32>, gave: Vec<i32>, offer: Vec<i32>, x_n: Vec<i32>, x_polarity: Vec<i32>, x_charge: Vec<i32>, arriving_polarity: Vec<i32>, put_polarity: Vec<i32>, wrote_polarity: Vec<i32>, arriving_charge: Vec<i32>, put_charge: Vec<i32>, wrote_charge: Vec<i32>, arriving_bounced: Vec<i32>, put_bounced: Vec<i32>, wrote_bounced: Vec<i32>, flip_polarity: Vec<i32>, flip_charge: Vec<i32>, there: Vec<i32>, source: Vec<i32>, into: Vec<i32>, density: Vec<i32>, met: Vec<i32>, made: Vec<i32>, made_at: Vec<i32>, grew_n: Vec<i32>, folded_at: Vec<i32>, last: Vec<i32>, newest: Vec<i32>, returning: Vec<i32>, lose: Vec<i32>, best: Vec<i32>, pick: Vec<i32>, landing: Vec<i32>, landing2: Vec<i32>, body_next: Vec<i32>, body_next_new: Vec<i32>, fired: Vec<i32>, dropped: Vec<i32>, momentum: Vec<i32>, hold_p: Vec<i32>, was_p: Vec<i32>, owed_p: Vec<i32>, room_s: Vec<i32>, advance: Vec<i32>, turn_p: Vec<i32>, moved: Vec<i32>, stand: Vec<i32>, going: Vec<i32>, blocked: Vec<i32>, against: Vec<i32>, swing: Vec<i32>, on: Vec<i32>, body_head: Vec<i32>, body_size: Vec<i32>, gate: Vec<i32>, across: Vec<i32>, opposite: Vec<i32>, unit: Vec<i32>, offset: Vec<i32>, bright: Vec<i32>, mass: Vec<i32>, weighs: Vec<i32>, moves: Vec<i32>, choose_polarity: Vec<i32>, choose_charge: Vec<i32> }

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
            if ((x.charge[(a) as usize] + x.charge[(b) as usize]) == 0) {
              { let v_ = 1; x.took[(a) as usize] += v_; }
              { let v_ = 1; x.took[(b) as usize] += v_; }
              let mut v3: i32 = x.opposite[(a) as usize];
              if !(x.active[(v3) as usize] > 0) {
                let mut v4: i32 = x.opposite[(a) as usize];
                let mut v5: i32 = x.across[(v4) as usize];
                if (v5 >= 0) {
                  let mut v6: i32 = (v5 / W);
                  if (x.there[(v6) as usize] != 1) {
                    { let v_ = 2; x.there[(v6) as usize] = v_; }
                  } else {
                    { let v_ = 1; x.grew_n[(v6) as usize] += v_; }
                    let mut v7: i32 = v6;
                    for i in 0..(64) {
                      if (v7 >= 0) {
                        { let v_ = 1; x.density[(v7) as usize] += v_; }
                        v7 = x.into[(v7) as usize];
                      }
                    }
                  }
                }
              }
              let mut v8: i32 = x.opposite[(b) as usize];
              if !(x.active[(v8) as usize] > 0) {
                let mut v9: i32 = x.opposite[(b) as usize];
                let mut v10: i32 = x.across[(v9) as usize];
                if (v10 >= 0) {
                  let mut v11: i32 = (v10 / W);
                  if (x.there[(v11) as usize] != 1) {
                    { let v_ = 2; x.there[(v11) as usize] = v_; }
                  } else {
                    { let v_ = 1; x.grew_n[(v11) as usize] += v_; }
                    let mut v12: i32 = v11;
                    for i in 0..(64) {
                      if (v12 >= 0) {
                        { let v_ = 1; x.density[(v12) as usize] += v_; }
                        v12 = x.into[(v12) as usize];
                      }
                    }
                  }
                }
              }
              let mut v13: i32 = (a / W);
              let mut v14: i32 = (b / W);
              { let v_ = 1; x.folds[(a) as usize] += v_; }
              { let v_ = (x.tick + 1); x.struck[(a) as usize] = v_; }
              { let v_ = 1; x.met[(v13) as usize] += v_; }
              { let v_ = 1; x.met[(v14) as usize] += v_; }
              if ((x.into[(v13) as usize] < 0) && (x.into[(v14) as usize] < 0)) {
                { let v_ = (1 + rnd(x.tick, 30, r)); x.offer[(a) as usize] = v_; }
              }
            } else {
              { let v_ = 1; x.put_bounced[(a) as usize] += v_; }
              { let v_ = 1; x.wrote_bounced[(a) as usize] += v_; }
              { let v_ = 1; x.put_bounced[(b) as usize] += v_; }
              { let v_ = 1; x.wrote_bounced[(b) as usize] += v_; }
              let mut v15: i32 = x.across[(a) as usize];
              if (v15 >= 0) {
                let mut v16: i32 = (v15 / W);
                if (x.there[(v16) as usize] != 1) {
                  { let v_ = 2; x.there[(v16) as usize] = v_; }
                } else {
                  { let v_ = 1; x.grew_n[(v16) as usize] += v_; }
                  let mut v17: i32 = v16;
                  for i in 0..(64) {
                    if (v17 >= 0) {
                      { let v_ = 1; x.density[(v17) as usize] += v_; }
                      v17 = x.into[(v17) as usize];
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
            let mut v15: i32 = 0;
            for e2 in 0..(W) {
              let mut ex: i32 = x.unit[((e2 * 3)) as usize];
              let mut ey: i32 = x.unit[(((e2 * 3) + 1)) as usize];
              let mut ez: i32 = x.unit[(((e2 * 3) + 2)) as usize];
              let mut over: i32 = (((ex * cx) + (ey * cy)) + (ez * cz));
              let mut along: i32 = (((ex * ux) + (ey * uy)) + (ez * uz));
              if (((e2 != v6) && (over > 0)) && (x.across[(((v5 * W) + e2)) as usize] >= 0)) {
                if ((along > v11) || ((along == v11) && (over > v12))) {
                  v11 = along;
                  v12 = over;
                  v4 = ((v5 * W) + e2);
                  v15 = 1;
                } else {
                  if ((along == v11) && (over == v12)) {
                    v15 = (v15 + 1);
                    if ((rnd(x.tick, 33, ((r * W) + e2)) % v15) == 0) {
                      v4 = ((v5 * W) + e2);
                    }
                  }
                }
              }
            }
          }
        }
        let mut v16: i32 = x.across[(v4) as usize];
        let mut v17: i32 = (if (v16 >= 0) { x.opposite[((v16).max(0)) as usize] } else { (-1) });
        let mut v18: i32 = (if (v0 == 1) { v3 } else { v17 });
        if (v18 >= 0) {
          { let v_ = x.active[(r) as usize]; x.arriving[(v18) as usize] += v_; }
          { let v_ = (x.came[(v18) as usize]).max((r + 1)); x.came[(v18) as usize] = v_; }
          { let v_ = x.polarity[(r) as usize]; x.arriving_polarity[(v18) as usize] += v_; }
          { let v_ = x.charge[(r) as usize]; x.arriving_charge[(v18) as usize] += v_; }
          let mut v19: i32 = (v18 / W);
          if (x.there[(v19) as usize] != 1) {
            { let v_ = 2; x.there[(v19) as usize] = v_; }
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

fn rule1_land(x: &mut World) {
  for r in 0..(P * W) {
    { let v_ = (x.arriving[(r) as usize]).min(1); x.active[(r) as usize] = v_; }
    let mut an_: i32 = x.arriving[(r) as usize];
    let mut ap_: i32 = x.arriving_polarity[(r) as usize];
    let mut aq_: i32 = x.arriving_charge[(r) as usize];
    { let v_ = (if (x.active[(r) as usize] > 0) { ((-1)).max((1).min(x.arriving_polarity[(r) as usize])) } else { 0 }); x.polarity[(r) as usize] = v_; }
    { let v_ = (if (x.active[(r) as usize] > 0) { (x.arriving_polarity[(r) as usize] - x.polarity[(r) as usize]) } else { 0 }); x.x_polarity[(r) as usize] = v_; }
    { let v_ = 0; x.arriving_polarity[(r) as usize] = v_; }
    if (x.polarity[(r) as usize] == 0) {
      { let v_ = 0; x.active[(r) as usize] = v_; }
    }
    { let v_ = (if (x.active[(r) as usize] > 0) { ((-1)).max((1).min(x.arriving_charge[(r) as usize])) } else { 0 }); x.charge[(r) as usize] = v_; }
    { let v_ = (if (x.active[(r) as usize] > 0) { (x.arriving_charge[(r) as usize] - x.charge[(r) as usize]) } else { 0 }); x.x_charge[(r) as usize] = v_; }
    { let v_ = 0; x.arriving_charge[(r) as usize] = v_; }
    { let v_ = 0; x.bounced[(r) as usize] = v_; }
    { let v_ = (if (x.x_polarity[(r) as usize] > 0) { x.x_polarity[(r) as usize] } else { (0 - x.x_polarity[(r) as usize]) }); x.x_n[(r) as usize] = v_; }
    if (an_ >= 2) {
      let mut pa_: i32 = (if (ap_ > 0) { ap_ } else { (0 - ap_) });
      let mut qa_: i32 = (if (aq_ > 0) { aq_ } else { (0 - aq_) });
      let mut m_: i32 = (if (pa_ > qa_) { pa_ } else { qa_ });
      if (((m_ - pa_) % 2) != 0) {
        m_ = (m_ + 1);
      }
      if (m_ == 0) {
        { let v_ = 0; x.active[(r) as usize] = v_; }
        { let v_ = 0; x.polarity[(r) as usize] = v_; }
        { let v_ = 0; x.charge[(r) as usize] = v_; }
        { let v_ = 0; x.x_polarity[(r) as usize] = v_; }
        { let v_ = 0; x.x_charge[(r) as usize] = v_; }
        { let v_ = 0; x.x_n[(r) as usize] = v_; }
      } else {
        { let v_ = 1; x.active[(r) as usize] = v_; }
        { let v_ = (if (ap_ > 0) { 1 } else { (if (ap_ < 0) { (-1) } else { (if ((rnd(x.tick, 4091, r) % 2) == 0) { 1 } else { (-1) }) }) }); x.polarity[(r) as usize] = v_; }
        let mut cs_: i32 = (if (aq_ > 0) { 1 } else { (if (aq_ < 0) { (-1) } else { 0 }) });
        { let v_ = (if (qa_ == m_) { cs_ } else { (if ((rnd(x.tick, 4092, r) % 2) == 0) { cs_ } else { 0 }) }); x.charge[(r) as usize] = v_; }
        { let v_ = (ap_ - x.polarity[(r) as usize]); x.x_polarity[(r) as usize] = v_; }
        { let v_ = (aq_ - x.charge[(r) as usize]); x.x_charge[(r) as usize] = v_; }
        { let v_ = (m_ - 1); x.x_n[(r) as usize] = v_; }
      }
    }
    { let v_ = 0; x.arriving[(r) as usize] = v_; }
  }
}

fn rule1_xland(x: &mut World) {
  for n in 0..(P) {
    for d in 0..(W) {
      let mut o: i32 = ((n * W) + d);
      if (x.x_n[(o) as usize] > 0) {
        let mut pr_: i32 = x.x_polarity[(o) as usize];
        let mut qr_: i32 = x.x_charge[(o) as usize];
        let mut left_: i32 = x.x_n[(o) as usize];
        for j in 0..(W) {
          if (left_ > 0) {
            let mut k: i32 = 0;
            let mut to: i32 = (-1);
            for e in 0..(W) {
              let mut t: i32 = ((n * W) + e);
              if ((x.active[(t) as usize] == 0) && (x.across[(t) as usize] >= 0)) {
                k = (k + 1);
                if ((rnd(x.tick, (4093 + j), ((o * W) + e)) % k) == 0) {
                  to = t;
                }
              }
            }
            if (to >= 0) {
              { let v_ = 1; x.active[(to) as usize] = v_; }
              { let v_ = (if (pr_ < 0) { (-1) } else { 1 }); x.polarity[(to) as usize] = v_; }
              pr_ = (pr_ - x.polarity[(to) as usize]);
              { let v_ = (if (qr_ > 0) { 1 } else { (if (qr_ < 0) { (-1) } else { 0 }) }); x.charge[(to) as usize] = v_; }
              qr_ = (qr_ - x.charge[(to) as usize]);
              left_ = (left_ - 1);
            }
          }
        }
        { let v_ = left_; x.x_n[(o) as usize] = v_; }
        { let v_ = pr_; x.x_polarity[(o) as usize] = v_; }
        { let v_ = qr_; x.x_charge[(o) as usize] = v_; }
      }
    }
  }
}

fn rule1_xback(x: &mut World) {
  for r in 0..(P * W) {
    let mut xb_: i32 = x.across[(r) as usize];
    if (xb_ >= 0) {
      let mut o: i32 = x.opposite[(xb_) as usize];
      if ((x.x_n[(o) as usize] > 0) && (x.active[(r) as usize] == 0)) {
        { let v_ = 1; x.active[(r) as usize] = v_; }
        { let v_ = (if (x.x_polarity[(o) as usize] < 0) { (-1) } else { 1 }); x.polarity[(r) as usize] = v_; }
        { let v_ = x.polarity[(r) as usize]; x.x_polarity[(o) as usize] -= v_; }
        { let v_ = (if (x.x_charge[(o) as usize] > 0) { 1 } else { (if (x.x_charge[(o) as usize] < 0) { (-1) } else { 0 }) }); x.charge[(r) as usize] = v_; }
        { let v_ = x.charge[(r) as usize]; x.x_charge[(o) as usize] -= v_; }
        { let v_ = 1; x.x_n[(o) as usize] -= v_; }
      }
    }
  }
}

fn rule1_xdrop(x: &mut World) {
  for r in 0..(P * W) {
    if (x.x_n[(r) as usize] > 0) {
      { let v_ = x.x_n[(r) as usize]; x.dropped[(r) as usize] += v_; }
    }
  }
}

fn rule1_xclear(x: &mut World) {
  for r in 0..(P * W) {
    { let v_ = 0; x.x_n[(r) as usize] = v_; }
    { let v_ = 0; x.x_polarity[(r) as usize] = v_; }
    { let v_ = 0; x.x_charge[(r) as usize] = v_; }
  }
}

fn rule2(x: &mut World) {
  for n in 0..(P) {
    if (x.there[(n) as usize] == 1) {
      let mut off: i32 = (rnd(x.tick, 60, n) % 33);
      let mut pick: i32 = (rnd(x.tick, 61, n) % 16);
      let mut st: i32 = 1;
      if ((pick % 8) == 0) {
        st = 1;
      }
      if ((pick % 8) == 1) {
        st = 4;
      }
      if ((pick % 8) == 2) {
        st = 7;
      }
      if ((pick % 8) == 3) {
        st = 10;
      }
      if ((pick % 8) == 4) {
        st = 14;
      }
      if ((pick % 8) == 5) {
        st = 17;
      }
      if ((pick % 8) == 6) {
        st = 20;
      }
      if ((pick % 8) == 7) {
        st = 25;
      }
      for j in 0..(33) {
        let mut k: i32 = (((j * st) + off) % 33);
        if (pick >= 8) {
          k = ((33 - 1) - k);
        }
        let mut a: i32 = ((n * W) + x.trade_of[((k * 4)) as usize]);
        let mut b: i32 = ((n * W) + x.trade_of[(((k * 4) + 1)) as usize]);
        let mut e: i32 = ((n * W) + x.trade_of[(((k * 4) + 2)) as usize]);
        let mut f: i32 = ((n * W) + x.trade_of[(((k * 4) + 3)) as usize]);
        if ((((x.active[(a) as usize] > 0) && (x.active[(b) as usize] > 0)) && (x.active[(e) as usize] == 0)) && (x.active[(f) as usize] == 0)) {
          if ((rnd(x.tick, 59, ((n * 33) + k)) % 2) == 0) {
            { let v_ = 0; x.active[(a) as usize] = v_; }
            { let v_ = 0; x.active[(b) as usize] = v_; }
            { let v_ = 1; x.active[(e) as usize] = v_; }
            { let v_ = 1; x.active[(f) as usize] = v_; }
            { let v_ = x.polarity[(a) as usize]; x.polarity[(e) as usize] = v_; }
            { let v_ = x.polarity[(b) as usize]; x.polarity[(f) as usize] = v_; }
            { let v_ = 0; x.polarity[(a) as usize] = v_; }
            { let v_ = 0; x.polarity[(b) as usize] = v_; }
            { let v_ = x.charge[(a) as usize]; x.charge[(e) as usize] = v_; }
            { let v_ = x.charge[(b) as usize]; x.charge[(f) as usize] = v_; }
            { let v_ = 0; x.charge[(a) as usize] = v_; }
            { let v_ = 0; x.charge[(b) as usize] = v_; }
            { let v_ = x.bounced[(a) as usize]; x.bounced[(e) as usize] = v_; }
            { let v_ = x.bounced[(b) as usize]; x.bounced[(f) as usize] = v_; }
            { let v_ = 0; x.bounced[(a) as usize] = v_; }
            { let v_ = 0; x.bounced[(b) as usize] = v_; }
          }
        } else {
          if ((((x.active[(a) as usize] == 0) && (x.active[(b) as usize] == 0)) && (x.active[(e) as usize] > 0)) && (x.active[(f) as usize] > 0)) {
            if ((rnd(x.tick, 59, ((n * 33) + k)) % 2) == 0) {
              { let v_ = 1; x.active[(a) as usize] = v_; }
              { let v_ = 1; x.active[(b) as usize] = v_; }
              { let v_ = 0; x.active[(e) as usize] = v_; }
              { let v_ = 0; x.active[(f) as usize] = v_; }
              { let v_ = x.polarity[(e) as usize]; x.polarity[(a) as usize] = v_; }
              { let v_ = x.polarity[(f) as usize]; x.polarity[(b) as usize] = v_; }
              { let v_ = 0; x.polarity[(e) as usize] = v_; }
              { let v_ = 0; x.polarity[(f) as usize] = v_; }
              { let v_ = x.charge[(e) as usize]; x.charge[(a) as usize] = v_; }
              { let v_ = x.charge[(f) as usize]; x.charge[(b) as usize] = v_; }
              { let v_ = 0; x.charge[(e) as usize] = v_; }
              { let v_ = 0; x.charge[(f) as usize] = v_; }
              { let v_ = x.bounced[(e) as usize]; x.bounced[(a) as usize] = v_; }
              { let v_ = x.bounced[(f) as usize]; x.bounced[(b) as usize] = v_; }
              { let v_ = 0; x.bounced[(e) as usize] = v_; }
              { let v_ = 0; x.bounced[(f) as usize] = v_; }
            }
          }
        }
      }
    }
  }
}

fn rule3(x: &mut World) {
  for n in 0..(P) {
    if ((x.there[(n) as usize] == 1) && (1 == 1)) {
      let mut ok: i32 = 1;
      let mut any: i32 = 0;
      for d in 0..(W) {
        let mut r: i32 = ((n * W) + d);
        let mut b: i32 = x.opposite[(r) as usize];
        if ((x.active[(r) as usize] == 0) && (x.active[(b) as usize] == 0)) {
          any = 1;
          let mut q: i32 = x.across[(r) as usize];
          if ((q >= 0) && (x.there[((q / W)) as usize] == 1)) {
            if (x.active[(x.opposite[(q) as usize]) as usize] > 0) {
              ok = 0;
            }
          }
        }
      }
      if ((ok == 1) && (any == 1)) {
        for d in 0..(W) {
          let mut r: i32 = ((n * W) + d);
          let mut b: i32 = x.opposite[(r) as usize];
          if ((x.active[(r) as usize] == 0) && (x.active[(b) as usize] == 0)) {
            let mut q: i32 = x.across[(r) as usize];
            if ((q >= 0) && (x.there[((q / W)) as usize] == 1)) {
              { let v_ = 1; x.gave[(x.opposite[(q) as usize]) as usize] += v_; }
              { let v_ = ((if ((rnd(x.tick, 78, (r).min(b)) % 2) == 0) { 1 } else { (-1) }) * (if (r < b) { 1 } else { (-1) })); x.put_polarity[(x.opposite[(q) as usize]) as usize] += v_; }
            }
          }
        }
        if (0 == 0) {
          for v0 in 0..(W) {
            let mut v1: i32 = ((n * W) + v0);
            { let v_ = 0; x.folds[(v1) as usize] = v_; }
          }
          let mut v2: i32 = (if (x.into[(n) as usize] < 0) { (x.last[(n) as usize] - 1) } else { n });
          if (v2 >= 0) {
            { let v_ = 1; x.returning[(v2) as usize] = v_; }
          } else {
            let mut v3: i32 = (-1);
            for v4 in 0..(W) {
              let mut v5: i32 = ((n * W) + v4);
              let mut v6: i32 = x.across[(v5) as usize];
              if ((v3 < 0) && (v6 >= 0)) {
                let mut v7: i32 = (v6 / W);
                if (x.there[(v7) as usize] != 1) {
                  v3 = v7;
                }
              }
            }
            if (v3 >= 0) {
              { let v_ = 2; x.there[(v3) as usize] = v_; }
            } else {
              { let v_ = 1; x.density[(n) as usize] += v_; }
            }
          }
          { let v_ = 1; x.made[(n) as usize] += v_; }
          { let v_ = (x.tick + 1); x.made_at[(n) as usize] = v_; }
        }
        { let v_ = 1; x.fired[(n) as usize] = v_; }
      }
    }
  }
}

fn rule3_done(x: &mut World) {
  for r in 0..(P * W) {
    if (x.gave[(r) as usize] > 0) {
      { let v_ = 1; x.active[(r) as usize] = v_; }
      { let v_ = 0; x.gave[(r) as usize] = v_; }
      { let v_ = 0; x.charge[(r) as usize] = v_; }
      { let v_ = 0; x.bounced[(r) as usize] = v_; }
      { let v_ = (if (x.put_polarity[(r) as usize] > 0) { 1 } else { (if (x.put_polarity[(r) as usize] < 0) { (-1) } else { (if ((rnd(x.tick, 79, r) % 2) == 0) { 1 } else { (-1) }) }) }); x.polarity[(r) as usize] = v_; }
      { let v_ = 0; x.put_polarity[(r) as usize] = v_; }
    }
  }
}

fn rule3_hand(x: &mut World) {
  for n in 0..(P) {
    if (x.fired[(n) as usize] == 1) {
      { let v_ = 0; x.fired[(n) as usize] = v_; }
      let mut v0: i32 = 0;
      for v1 in 0..(W) {
        let mut v2: i32 = ((n * W) + v1);
        let mut v3: i32 = x.across[(v2) as usize];
        let mut v4: i32 = (if (v3 >= 0) { (v3 / W) } else { (-1) });
        if ((((v2 - ((v2 / W) * W)) >= WAYS) && !(x.active[(v2) as usize] > 0)) && (v4 >= 0)) {
          v0 = (v0 + 1);
        }
      }
      let mut v5: i32 = 0;
      for v6 in 0..(W) {
        let mut v7: i32 = ((n * W) + v6);
        let mut v8: i32 = x.across[(v7) as usize];
        let mut v9: i32 = (if (v8 >= 0) { (v8 / W) } else { (-1) });
        if ((!((v7 - ((v7 / W) * W)) >= WAYS) && !(x.active[(v7) as usize] > 0)) && (v9 >= 0)) {
          v5 = (v5 + 1);
        }
      }
      let mut v10: i32 = (v0).min(v5);
      let mut v11: i32 = 0;
      for v12 in 0..(W) {
        let mut v13: i32 = ((n * W) + v12);
        let mut v14: i32 = x.across[(v13) as usize];
        let mut v15: i32 = (if (v14 >= 0) { (v14 / W) } else { (-1) });
        if ((((v13 - ((v13 / W) * W)) >= WAYS) && !(x.active[(v13) as usize] > 0)) && (v15 >= 0)) {
          v11 = (v11 + 1);
        }
      }
      let mut v16: i32 = (rnd(x.tick, 64, n) % (1).max(v11));
      let mut v17: i32 = 0;
      for v18 in 0..(W) {
        let mut v19: i32 = ((n * W) + v18);
        let mut v20: i32 = x.across[(v19) as usize];
        let mut v21: i32 = (if (v20 >= 0) { (v20 / W) } else { (-1) });
        if ((!((v19 - ((v19 / W) * W)) >= WAYS) && !(x.active[(v19) as usize] > 0)) && (v21 >= 0)) {
          v17 = (v17 + 1);
        }
      }
      let mut v22: i32 = (rnd(x.tick, 65, n) % (1).max(v17));
      let mut v23: i32 = 0;
      for v24 in 0..(W) {
        let mut v25: i32 = ((n * W) + v24);
        let mut v26: i32 = x.across[(v25) as usize];
        let mut v27: i32 = (if (v26 >= 0) { (v26 / W) } else { (-1) });
        if ((((v25 - ((v25 / W) * W)) >= WAYS) && !(x.active[(v25) as usize] > 0)) && (v27 >= 0)) {
          if ((((v23 - v16) + v11) % (1).max(v11)) < v10) {
            { let v_ = 1; x.gave[(v25) as usize] += v_; }
          }
          v23 = (v23 + 1);
        }
      }
      let mut v28: i32 = 0;
      for v29 in 0..(W) {
        let mut v30: i32 = ((n * W) + v29);
        let mut v31: i32 = x.across[(v30) as usize];
        let mut v32: i32 = (if (v31 >= 0) { (v31 / W) } else { (-1) });
        if ((((v30 - ((v30 / W) * W)) >= WAYS) && !(x.active[(v30) as usize] > 0)) && (v32 >= 0)) {
          if ((((v28 - v16) + v11) % (1).max(v11)) < v10) {
            { let v_ = 1; x.put_polarity[(v30) as usize] += v_; }
            { let v_ = 1; x.wrote_polarity[(v30) as usize] += v_; }
          }
          v28 = (v28 + 1);
        }
      }
      let mut v33: i32 = 0;
      for v34 in 0..(W) {
        let mut v35: i32 = ((n * W) + v34);
        let mut v36: i32 = x.across[(v35) as usize];
        let mut v37: i32 = (if (v36 >= 0) { (v36 / W) } else { (-1) });
        if ((!((v35 - ((v35 / W) * W)) >= WAYS) && !(x.active[(v35) as usize] > 0)) && (v37 >= 0)) {
          if ((((v33 - v22) + v17) % (1).max(v17)) < v10) {
            { let v_ = 1; x.gave[(v35) as usize] += v_; }
          }
          v33 = (v33 + 1);
        }
      }
      let mut v38: i32 = (-1);
      let mut v39: i32 = 0;
      for v40 in 0..(W) {
        let mut v41: i32 = ((n * W) + v40);
        let mut v42: i32 = x.across[(v41) as usize];
        let mut v43: i32 = (if (v42 >= 0) { (v42 / W) } else { (-1) });
        if ((!((v41 - ((v41 / W) * W)) >= WAYS) && !(x.active[(v41) as usize] > 0)) && (v43 >= 0)) {
          if ((((v39 - v22) + v17) % (1).max(v17)) < v10) {
            { let v_ = v38; x.put_polarity[(v41) as usize] += v_; }
            { let v_ = 1; x.wrote_polarity[(v41) as usize] += v_; }
          }
          v39 = (v39 + 1);
        }
      }
    }
  }
}

fn rule3_handdone(x: &mut World) {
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

fn rule3_there(x: &mut World) {
  for n in 0..(P) {
    if (x.there[(n) as usize] == 2) {
      { let v_ = 1; x.there[(n) as usize] = v_; }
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
        if (((x.on[(v1) as usize] > 0) && (x.gate[((((v1 * W) + r) - (v0 * W))) as usize] > 0)) && (rnd(x.tick, 80, r) < x.bright[((((v1 * W) + r) - (v0 * W))) as usize])) {
          v2 = 1;
        }
      }
      let mut v3: i32 = (r / W);
      let mut v4: i32 = x.source[(v3) as usize];
      if ((v2 == 1) && ((rnd(x.tick, 81, x.body_head[((v4).max(0)) as usize]) / 2097152) < x.stand[(v4) as usize])) {
        let mut v5: i32 = (r / W);
        let mut v6: i32 = x.source[(v5) as usize];
        if (r >= 0) {
          if !(x.active[(r) as usize] > 0) {
            { let v_ = 1; x.gave[(r) as usize] += v_; }
            let mut v7: i32 = (if (v6 >= 0) { (x.choose_polarity[((((v6).max(0) * W) + (r - ((r / W) * W)))) as usize] * (1 - (2 * x.flip_polarity[((((v6).max(0) * W) + (r - ((r / W) * W)))) as usize]))) } else { 0 });
            { let v_ = v7; x.put_polarity[(r) as usize] += v_; }
            { let v_ = 1; x.wrote_polarity[(r) as usize] += v_; }
            let mut v8: i32 = (if (v6 >= 0) { (x.choose_charge[((((v6).max(0) * W) + (r - ((r / W) * W)))) as usize] * (1 - (2 * x.flip_charge[((((v6).max(0) * W) + (r - ((r / W) * W)))) as usize]))) } else { 0 });
            { let v_ = v8; x.put_charge[(r) as usize] += v_; }
            { let v_ = 1; x.wrote_charge[(r) as usize] += v_; }
          }
          let mut v9: i32 = (r - ((r / W) * W));
          if (v6 >= 0) {
            { let v_ = x.offset[(((v9 * 3) + 0)) as usize]; x.momentum[(((v6 * 3) + 0)) as usize] -= v_; }
            { let v_ = x.offset[(((v9 * 3) + 0)) as usize]; x.was_p[(((v6 * 3) + 0)) as usize] -= v_; }
            { let v_ = x.offset[(((v9 * 3) + 1)) as usize]; x.momentum[(((v6 * 3) + 1)) as usize] -= v_; }
            { let v_ = x.offset[(((v9 * 3) + 1)) as usize]; x.was_p[(((v6 * 3) + 1)) as usize] -= v_; }
            { let v_ = x.offset[(((v9 * 3) + 2)) as usize]; x.momentum[(((v6 * 3) + 2)) as usize] -= v_; }
            { let v_ = x.offset[(((v9 * 3) + 2)) as usize]; x.was_p[(((v6 * 3) + 2)) as usize] -= v_; }
          }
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
    { let v_ = 0; x.moved[(s) as usize] = v_; }
    { let v_ = 0; x.going[(s) as usize] = v_; }
    { let v_ = 0; x.blocked[(s) as usize] = v_; }
    { let v_ = 0; x.against[(s) as usize] = v_; }
    { let v_ = 0; x.swing[(s) as usize] = v_; }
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
    if ((g > 0) && (x.weighs[(s) as usize] > 0)) {
      let mut t: i32 = ((a0 * 4096) / g);
      let mut wh: i32 = ((x.weighs[(s) as usize] / 65536) * (65536 / 65536));
      let mut wl: i32 = (x.weighs[(s) as usize] - ((x.weighs[(s) as usize] / 65536) * 65536));
      let mut t8: i32 = (t / 256);
      let mut r: i32 = 2000000000;
      if (((wh == 0) || (t < (2000000000 / (1).max(wh)))) && ((wl == 0) || (t8 < (2000000000 / (1).max(wl))))) {
        r = (2000000000).min((((t * wh) + ((t8 * wl) / (65536 / 256))) + (((t - (t8 * 256)) * (wl / 256)) / (65536 / 256))));
      }
      if (r < 523000) {
        nu = (root((4096 * (1024 + r))) - 2048);
      } else {
        nu = ((64 * root((1024 + r))) - 2048);
      }
    }
    for i in 0..(3) {
      let mut h: i32 = ((-26000)).max((26000).min((x.hold_p[(((s * 3) + i)) as usize] / 256)));
      { let v_ = ((x.owed_p[(((s * 3) + i)) as usize] + ((nu / 4096) * h)) + (((nu - ((nu / 4096) * 4096)) * h) / 4096)); x.owed_p[(((s * 3) + i)) as usize] = v_; }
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
      let mut px: i32 = (x.momentum[((s * 3)) as usize] * 65536);
      let mut py: i32 = (x.momentum[(((s * 3) + 1)) as usize] * 65536);
      let mut pz: i32 = (x.momentum[(((s * 3) + 2)) as usize] * 65536);
      let mut most: i32 = ((x.mass[(s) as usize]).max((px).max((0 - px)))).max(((py).max((0 - py))).max((pz).max((0 - pz))));
      let mut fine: i32 = (1).max((20000 / (1).max(most)));
      let mut cut: i32 = (1).max((most / 20000));
      let mut m: i32 = ((x.mass[(s) as usize] * fine) / cut);
      px = ((px * fine) / cut);
      py = ((py * fine) / cut);
      pz = ((pz * fine) / cut);
      let mut size: i32 = (1).max(root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))));
      { let v_ = ((m * 1024) / size); x.stand[(s) as usize] = v_; }
      let mut ix: i32 = (((px * 1024) * FINE) / size);
      let mut iy: i32 = (((py * 1024) * FINE) / size);
      let mut iz: i32 = (((pz * 1024) * FINE) / size);
      if (FINE > 1) {
        let mut pace: i32 = (1024 * FINE);
        let mut closest: i32 = 0;
        for d in 0..(WAYS) {
          let mut toward: i32 = (((px * x.offset[((d * 3)) as usize]) + (py * x.offset[(((d * 3) + 1)) as usize])) + (pz * x.offset[(((d * 3) + 2)) as usize]));
          let mut o2: i32 = (((x.offset[((d * 3)) as usize] * x.offset[((d * 3)) as usize]) + (x.offset[(((d * 3) + 1)) as usize] * x.offset[(((d * 3) + 1)) as usize])) + (x.offset[(((d * 3) + 2)) as usize] * x.offset[(((d * 3) + 2)) as usize]));
          if (toward > 0) {
            let mut c: i32 = ((toward * 512) / (1).max(root((o2 * 1024))));
            let mut reach: i32 = ((1024 * FINE)).min(root((o2 * 1048576)));
            if (c > closest) {
              closest = c;
              pace = reach;
            } else {
              if (c == closest) {
                pace = (pace).min(reach);
              }
            }
          }
        }
        let mut il: i32 = root((((ix * ix) + (iy * iy)) + (iz * iz)));
        if (il > pace) {
          ix = ((ix * pace) / il);
          iy = ((iy * pace) / il);
          iz = ((iz * pace) / il);
        }
      }
      let mut ax: i32 = (x.advance[((s * 3)) as usize] + ix);
      let mut ay: i32 = (x.advance[(((s * 3) + 1)) as usize] + iy);
      let mut az: i32 = (x.advance[(((s * 3) + 2)) as usize] + iz);
      { let v_ = ax; x.advance[((s * 3)) as usize] = v_; }
      { let v_ = ay; x.advance[(((s * 3) + 1)) as usize] = v_; }
      { let v_ = az; x.advance[(((s * 3) + 2)) as usize] = v_; }
      most = 0;
      let mut ties: i32 = 0;
      for d in 0..(WAYS) {
        let mut along: i32 = (((ax * x.offset[((d * 3)) as usize]) + (ay * x.offset[(((d * 3) + 1)) as usize])) + (az * x.offset[(((d * 3) + 2)) as usize]));
        let mut stepsq: i32 = (1024 * (((x.offset[((d * 3)) as usize] * x.offset[((d * 3)) as usize]) + (x.offset[(((d * 3) + 1)) as usize] * x.offset[(((d * 3) + 1)) as usize])) + (x.offset[(((d * 3) + 2)) as usize] * x.offset[(((d * 3) + 2)) as usize])));
        let mut fit: i32 = ((2 * along) - stepsq);
        if ((along >= stepsq) && (fit > 0)) {
          if (fit > most) {
            most = fit;
            { let v_ = (d + 1); x.going[(s) as usize] = v_; }
            ties = 1;
          } else {
            if (fit == most) {
              ties = (ties + 1);
              if ((rnd(x.tick, 65521, ((x.body_head[(s) as usize] * WAYS) + d)) % ties) == 0) {
                { let v_ = (d + 1); x.going[(s) as usize] = v_; }
              }
            }
          }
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
    let mut top: i32 = (-1);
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
                let mut c: i32 = rnd(x.tick, 65519, ((n * W) + e));
                if (c > top) {
                  top = c;
                  best = (s + 1);
                } else {
                  if (c == top) {
                    best = (best).max((s + 1));
                  }
                }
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
          if ((x.source[(m) as usize] >= 0) && (x.source[(m) as usize] != s)) {
            { let v_ = (x.against[(s) as usize]).max((x.source[(m) as usize] + 1)); x.against[(s) as usize] = v_; }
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

fn rule5_side(x: &mut World) {
  for s in 0..(S) {
    if (((x.blocked[(s) as usize] == 1) && (x.against[(s) as usize] > 0)) && (x.going[(s) as usize] > 0)) {
      let mut d: i32 = (x.going[(s) as usize] - 1);
      let mut best: i32 = 0;
      let mut pick: i32 = 0;
      let mut ties: i32 = 0;
      for e in 0..(WAYS) {
        let mut sx: i32 = (x.offset[((e * 3)) as usize] - x.offset[((d * 3)) as usize]);
        let mut sy: i32 = (x.offset[(((e * 3) + 1)) as usize] - x.offset[(((d * 3) + 1)) as usize]);
        let mut sz: i32 = (x.offset[(((e * 3) + 2)) as usize] - x.offset[(((d * 3) + 2)) as usize]);
        if (((sx != 0) || (sy != 0)) || (sz != 0)) {
          let mut near: i32 = 0;
          for f in 0..(WAYS) {
            if (((x.offset[((f * 3)) as usize] == sx) && (x.offset[(((f * 3) + 1)) as usize] == sy)) && (x.offset[(((f * 3) + 2)) as usize] == sz)) {
              near = 1;
            }
          }
          let mut ss: i32 = (((sx * sx) + (sy * sy)) + (sz * sz));
          let mut es: i32 = (((x.offset[((e * 3)) as usize] * sx) + (x.offset[(((e * 3) + 1)) as usize] * sy)) + (x.offset[(((e * 3) + 2)) as usize] * sz));
          let mut tx: i32 = ((x.offset[((e * 3)) as usize] * ss) - (es * sx));
          let mut ty: i32 = ((x.offset[(((e * 3) + 1)) as usize] * ss) - (es * sy));
          let mut tz: i32 = ((x.offset[(((e * 3) + 2)) as usize] * ss) - (es * sz));
          let mut open: i32 = 1;
          let mut k: i32 = x.body_head[(s) as usize];
          for i in 0..(x.body_size[(s) as usize]) {
            if (k >= 0) {
              let mut a: i32 = x.across[(((k * W) + e)) as usize];
              if (a < 0) {
                open = 0;
              } else {
                if ((x.source[((a / W)) as usize] >= 0) && (x.source[((a / W)) as usize] != s)) {
                  open = 0;
                }
              }
              k = x.body_next[(k) as usize];
            }
          }
          if (((near == 1) && (open == 1)) && (((tx != 0) || (ty != 0)) || (tz != 0))) {
            let mut fit: i32 = (((x.advance[((s * 3)) as usize] * x.offset[((e * 3)) as usize]) + (x.advance[(((s * 3) + 1)) as usize] * x.offset[(((e * 3) + 1)) as usize])) + (x.advance[(((s * 3) + 2)) as usize] * x.offset[(((e * 3) + 2)) as usize]));
            if ((pick == 0) || (fit > best)) {
              best = fit;
              pick = (e + 1);
              ties = 1;
            } else {
              if (fit == best) {
                ties = (ties + 1);
                if ((rnd(x.tick, 65513, ((x.body_head[(s) as usize] * WAYS) + e)) % ties) == 0) {
                  pick = (e + 1);
                }
              }
            }
          }
        }
      }
      if (pick > 0) {
        { let v_ = (d + 1); x.swing[(s) as usize] = v_; }
        { let v_ = pick; x.going[(s) as usize] = v_; }
        { let v_ = 0; x.blocked[(s) as usize] = v_; }
      }
    }
  }
}

fn rule5_claim2(x: &mut World) {
  for n in 0..(P) {
    let mut best: i32 = 0;
    let mut top: i32 = (-1);
    if (x.landing[(n) as usize] == 0) {
      for e in 0..(W) {
        let mut q: i32 = x.across[(((n * W) + e)) as usize];
        if (q >= 0) {
          let mut o: i32 = (q / W);
          let mut s: i32 = x.source[(o) as usize];
          if (s >= 0) {
            if (x.swing[(s) as usize] > 0) {
              let mut a: i32 = x.across[((((o * W) + x.going[(s) as usize]) - 1)) as usize];
              if (a >= 0) {
                if (((a / W) == n) && ((x.source[(n) as usize] < 0) || (x.source[(n) as usize] == s))) {
                  let mut c: i32 = rnd(x.tick, 65517, ((n * W) + e));
                  if (c > top) {
                    top = c;
                    best = (s + 1);
                  } else {
                    if (c == top) {
                      best = (best).max((s + 1));
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    { let v_ = best; x.landing2[(n) as usize] = v_; }
  }
}

fn rule5_ahead2(x: &mut World) {
  for n in 0..(P) {
    let mut s: i32 = x.source[(n) as usize];
    if (s >= 0) {
      if (x.swing[(s) as usize] > 0) {
        let mut q: i32 = x.across[((((n * W) + x.going[(s) as usize]) - 1)) as usize];
        let mut free: i32 = 0;
        if (q >= 0) {
          let mut m: i32 = (q / W);
          if (((x.source[(m) as usize] < 0) || (x.source[(m) as usize] == s)) && (x.landing2[(m) as usize] == (s + 1))) {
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
      if ((x.blocked[(s) as usize] == 0) && (x.swing[(s) as usize] == 0)) {
        { let v_ = s; x.source[(n) as usize] = v_; }
        { let v_ = 1; x.there[(n) as usize] = v_; }
        { let v_ = x.body_next_new[(n) as usize]; x.body_next[(n) as usize] = v_; }
        if (x.into[(n) as usize] >= 0) {
          { let v_ = 1; x.returning[(n) as usize] = v_; }
        }
      }
      { let v_ = 0; x.landing[(n) as usize] = v_; }
    }
    let mut s2: i32 = (x.landing2[(n) as usize] - 1);
    if (s2 >= 0) {
      if ((x.blocked[(s2) as usize] == 0) && (x.swing[(s2) as usize] > 0)) {
        { let v_ = s2; x.source[(n) as usize] = v_; }
        { let v_ = 1; x.there[(n) as usize] = v_; }
        { let v_ = x.body_next_new[(n) as usize]; x.body_next[(n) as usize] = v_; }
        if (x.into[(n) as usize] >= 0) {
          { let v_ = 1; x.returning[(n) as usize] = v_; }
        }
      }
      { let v_ = 0; x.landing2[(n) as usize] = v_; }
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
    if (x.blocked[(s) as usize] == 1) {
      { let v_ = 1024; x.stand[(s) as usize] = v_; }
      let mut reach: i32 = 1;
      for d in 0..(WAYS) {
        for i in 0..(3) {
          reach = (reach).max((x.offset[(((d * 3) + i)) as usize]).max((0 - x.offset[(((d * 3) + i)) as usize])));
        }
      }
      for i in 0..(3) {
        { let v_ = ((0 - (1024 * reach))).max(((1024 * reach)).min(x.advance[(((s * 3) + i)) as usize])); x.advance[(((s * 3) + i)) as usize] = v_; }
      }
    }
    if ((x.going[(s) as usize] > 0) && (x.blocked[(s) as usize] == 0)) {
      { let v_ = x.going[(s) as usize]; x.moved[(s) as usize] = v_; }
      let mut h: i32 = x.across[((((x.body_head[(s) as usize] * W) + x.going[(s) as usize]) - 1)) as usize];
      if (h >= 0) {
        { let v_ = (h / W); x.body_head[(s) as usize] = v_; }
      }
      for i in 0..(3) {
        { let v_ = (1024 * x.offset[((((x.going[(s) as usize] - 1) * 3) + i)) as usize]); x.advance[(((s * 3) + i)) as usize] -= v_; }
      }
      if (x.swing[(s) as usize] > 0) {
        let mut d: i32 = (x.swing[(s) as usize] - 1);
        let mut e: i32 = (x.going[(s) as usize] - 1);
        let mut b: i32 = (x.against[(s) as usize] - 1);
        let mut sx: i32 = (x.offset[((e * 3)) as usize] - x.offset[((d * 3)) as usize]);
        let mut sy: i32 = (x.offset[(((e * 3) + 1)) as usize] - x.offset[(((d * 3) + 1)) as usize]);
        let mut sz: i32 = (x.offset[(((e * 3) + 2)) as usize] - x.offset[(((d * 3) + 2)) as usize]);
        let mut ss: i32 = (((sx * sx) + (sy * sy)) + (sz * sz));
        let mut es: i32 = (((x.offset[((e * 3)) as usize] * sx) + (x.offset[(((e * 3) + 1)) as usize] * sy)) + (x.offset[(((e * 3) + 2)) as usize] * sz));
        let mut tx: i32 = ((x.offset[((e * 3)) as usize] * ss) - (es * sx));
        let mut ty: i32 = ((x.offset[(((e * 3) + 1)) as usize] * ss) - (es * sy));
        let mut tz: i32 = ((x.offset[(((e * 3) + 2)) as usize] * ss) - (es * sz));
        let mut tt: i32 = (((tx * tx) + (ty * ty)) + (tz * tz));
        let mut sl: i32 = (1).max(root((ss * 1048576)));
        let mut tl: i32 = (1).max(root((tt * 1048576)));
        let mut fb: i32 = 1024;
        if (x.moves[(b) as usize] > 0) {
          let mut tot: i32 = (x.mass[(s) as usize] + x.mass[(b) as usize]);
          let mut k: i32 = (1 + (tot / 2000000));
          fb = (if (tot > 0) { (((x.mass[(b) as usize] / k) * 1024) / (1).max((tot / k))) } else { 512 });
        }
        let mut rx: i32 = (((x.momentum[((s * 3)) as usize] * fb) / 1024) - ((x.momentum[((b * 3)) as usize] * (1024 - fb)) / 1024));
        let mut ry: i32 = (((x.momentum[(((s * 3) + 1)) as usize] * fb) / 1024) - ((x.momentum[(((b * 3) + 1)) as usize] * (1024 - fb)) / 1024));
        let mut rz: i32 = (((x.momentum[(((s * 3) + 2)) as usize] * fb) / 1024) - ((x.momentum[(((b * 3) + 2)) as usize] * (1024 - fb)) / 1024));
        let mut ra: i32 = (((((rx * sx) + (ry * sy)) + (rz * sz)) * 1024) / sl);
        let mut rc: i32 = (((((rx * tx) + (ry * ty)) + (rz * tz)) * 1024) / tl);
        let mut rr: i32 = (2 * root((((ra * ra) / 4) + ((rc * rc) / 4))));
        let mut sg: i32 = (if (rc < 0) { (-1) } else { 1 });
        let mut dx: i32 = (((((0 - ra) * sx) * 1024) / sl) + (((((sg * rr) - rc) * tx) * 1024) / tl));
        let mut dy: i32 = (((((0 - ra) * sy) * 1024) / sl) + (((((sg * rr) - rc) * ty) * 1024) / tl));
        let mut dz: i32 = (((((0 - ra) * sz) * 1024) / sl) + (((((sg * rr) - rc) * tz) * 1024) / tl));
        { let v_ = dx; x.turn_p[((s * 3)) as usize] += v_; }
        { let v_ = dy; x.turn_p[(((s * 3) + 1)) as usize] += v_; }
        { let v_ = dz; x.turn_p[(((s * 3) + 2)) as usize] += v_; }
        if (x.moves[(b) as usize] > 0) {
          { let v_ = dx; x.turn_p[((b * 3)) as usize] -= v_; }
          { let v_ = dy; x.turn_p[(((b * 3) + 1)) as usize] -= v_; }
          { let v_ = dz; x.turn_p[(((b * 3) + 2)) as usize] -= v_; }
        }
        let mut av: i32 = (((x.advance[((s * 3)) as usize] * sx) + (x.advance[(((s * 3) + 1)) as usize] * sy)) + (x.advance[(((s * 3) + 2)) as usize] * sz));
        { let v_ = ((av * sx) / ss); x.advance[((s * 3)) as usize] -= v_; }
        { let v_ = ((av * sy) / ss); x.advance[(((s * 3) + 1)) as usize] -= v_; }
        { let v_ = ((av * sz) / ss); x.advance[(((s * 3) + 2)) as usize] -= v_; }
      }
    }
  }
}

fn rule5_turned(x: &mut World) {
  for s in 0..(S) {
    for i in 0..(3) {
      { let v_ = x.turn_p[(((s * 3) + i)) as usize]; x.momentum[(((s * 3) + i)) as usize] += v_; }
      { let v_ = x.turn_p[(((s * 3) + i)) as usize]; x.was_p[(((s * 3) + i)) as usize] += v_; }
      { let v_ = 0; x.turn_p[(((s * 3) + i)) as usize] = v_; }
    }
  }
}

fn main() {
  let mut x = World { tick: 0, active: unpacked("1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 1 2 0 1 -1 1 0 8 -1 3 0 4 1 1 0 3 1 1 0 1 1 1 0 5 -1 1 0 3 -1 1 0 4 1 1 0 2 1 3 -1 1 0 2 -1 1 0 1 1 1 -1 1 0 2 -1 1 0 2 1 1 0 6 1 1 0 3 -1 2 1 1 0 2 1 1 -1 1 0 1 -1 1 0 5 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 2 1 1 0 3 -1 1 0 2 1 1 0 2 -1 1 0 3 -1 2 0 3 -1 1 0 3 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 5 1 1 -1 1 0 1 1 1 -1 1 0 1 -1 1 0 1 1 1 0 3 -1 1 0 1 -1 2 0 3 1 1 -1 1 1 1 0 1 1 1 0 3 1 4 -1 1 0 1 -1 1 0 1 -1 1 0 2 1 1 -1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 5 1 1 0 7 1 2 0 2 -1 1 0 4 1 1 0 1 1 1 -1 2 1 1 0 6 -1 1 0 1 -1 1 0 2 -1 2 0 2 1 1 0 11 -1 1 0 7 1 1 0 4 1 1 0 1 1 1 0 4 -1 1 0 2 1 2 0 1 1 1 0 8 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 1 1 -1 1 0 3 -1 1 0 4 1 1 0 1 -1 1 1 2 0 5 1 1 0 1 -1 2 0 1 -1 2 0 1 1 1 0 9 1 1 0 1 -1 1 1 2 0 1 -1 1 0 5 -1 1 0 2 -1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 1 1 1 0 1 -1 2 0 3 1 2 0 2 1 1 0 1 -1 1 0 2 1 1 0 2 -1 1 0 2 1 1 -1 2 0 3 -1 1 0 2 1 1 0 1 1 1 0 4 1 1 0 5 -1 3 0 3 -1 1 0 4 -1 1 1 2 0 4 1 2 0 1 1 2 0 1 -1 2 1 4 -1 2 0 1 -1 2 1 1 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 1 1 0 2 -1 1 0 4 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 0 3 1 3 0 2 -1 2 1 1 0 4 -1 3 0 1 1 1 0 1 1 1 -1 1 0 2 1 1 0 3 1 1 0 1 -1 1 0 4 1 1 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 1 1 0 5 1 2 0 1 -1 1 0 2 -1 1 0 5 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1"), polarity: unpacked("1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 -1 2 -2 1 -1 1 0 6 -2 1 0 1 1 3 0 4 -1 1 0 3 -1 1 0 1 -1 1 0 5 1 1 0 3 1 1 0 4 -1 1 0 2 -1 3 1 1 0 2 1 1 0 1 -1 1 1 1 0 2 1 1 0 2 -1 1 0 6 -1 1 0 3 1 3 0 2 1 2 0 1 1 1 0 2 2 1 0 2 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 1 -2 1 -1 1 0 1 -2 2 -1 1 0 2 -1 1 0 2 -1 1 0 3 1 2 0 3 1 1 0 3 1 2 0 3 -1 2 0 1 -1 1 0 1 -1 1 0 5 -1 1 1 1 0 1 -1 1 1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 1 1 2 0 3 -1 1 1 1 -1 1 0 1 -1 1 0 3 -1 4 1 1 0 1 1 1 0 1 1 1 0 2 1 2 2 1 1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 4 -2 1 -1 1 0 7 -1 2 0 2 1 1 0 4 -1 1 0 1 -1 1 1 2 -1 1 0 6 1 1 0 1 1 1 0 2 1 2 0 2 -1 1 0 11 1 1 0 7 -1 1 0 4 -1 1 0 1 -1 1 0 4 1 1 0 2 1 2 2 1 1 1 2 1 0 7 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 -1 2 0 3 -1 1 0 4 -1 1 -2 1 1 1 -1 2 0 5 -1 1 0 1 1 2 0 1 1 2 0 1 -1 1 0 9 -1 1 0 1 1 1 -1 2 0 1 1 1 0 5 1 1 0 2 1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 2 -2 1 -1 2 0 3 -1 2 0 2 -1 1 0 1 1 1 0 2 -1 1 0 2 1 1 0 2 -1 1 1 2 0 3 1 1 0 2 -1 1 0 1 -1 1 0 4 -1 1 0 5 1 3 0 3 1 1 0 4 1 1 -1 2 0 4 -1 2 0 1 -1 2 0 1 1 8 0 1 1 3 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 -1 1 -2 1 0 1 -1 1 -2 1 0 3 -1 1 0 3 1 1 0 1 -1 1 0 1 1 1 0 3 -1 3 0 2 1 2 -1 1 0 4 1 3 0 1 -1 1 0 1 -1 1 1 1 0 2 -1 1 0 3 -1 1 0 1 1 1 0 4 -1 1 1 1 0 3 1 1 0 1 -1 1 0 1 1 1 -1 1 0 5 1 2 0 1 1 1 0 2 1 1 0 1 2 1 0 3 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1"), charge: unpacked("1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 1 2 0 1 -1 1 0 8 -1 3 0 4 1 1 0 3 1 1 0 1 1 1 0 5 -1 1 0 3 -1 1 0 4 1 1 0 2 1 3 -1 1 0 2 -1 1 0 1 1 1 -1 1 0 2 -1 1 0 2 1 1 0 6 1 1 0 3 -1 2 1 1 0 2 1 1 -1 1 0 1 -1 1 0 5 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 2 1 1 0 3 -1 1 0 2 1 1 0 2 -1 1 0 3 -1 2 0 3 -1 1 0 3 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 5 1 1 -1 1 0 1 1 1 -1 1 0 1 -1 1 0 1 1 1 0 3 -1 1 0 1 -1 2 0 3 1 1 -1 1 1 1 0 1 1 1 0 3 1 4 -1 1 0 1 -1 1 0 1 -1 1 0 2 1 1 -1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 5 1 1 0 7 1 2 0 2 -1 1 0 4 1 1 0 1 1 1 -1 2 1 1 0 6 -1 1 0 1 -1 1 0 2 -1 2 0 2 1 1 0 11 -1 1 0 7 1 1 0 4 1 1 0 1 1 1 0 4 -1 1 0 2 1 2 0 1 1 1 0 8 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 1 1 -1 1 0 3 -1 1 0 4 1 1 0 1 -1 1 1 2 0 5 1 1 0 1 -1 2 0 1 -1 2 0 1 1 1 0 9 1 1 0 1 -1 1 1 2 0 1 -1 1 0 5 -1 1 0 2 -1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 1 1 1 0 1 -1 2 0 3 1 2 0 2 1 1 0 1 -1 1 0 2 1 1 0 2 -1 1 0 2 1 1 -1 2 0 3 -1 1 0 2 1 1 0 1 1 1 0 4 1 1 0 5 -1 3 0 3 -1 1 0 4 -1 1 1 2 0 4 1 2 0 1 1 2 0 1 -1 2 1 4 -1 2 0 1 -1 2 1 1 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 1 1 0 2 -1 1 0 4 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 0 3 1 3 0 2 -1 2 1 1 0 4 -1 3 0 1 1 1 0 1 1 1 -1 1 0 2 1 1 0 3 1 1 0 1 -1 1 0 4 1 1 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 1 1 0 5 1 2 0 1 -1 1 0 2 -1 1 0 5 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1"), bounced: vec![0; 1296], trade_of: unpacked("0 1 3 1 1 1 2 1 0 1 6 1 3 1 4 1 0 1 7 1 3 1 5 1 0 1 5 1 3 2 0 1 3 1 -2 1 4 1 0 1 3 1 -1 1 3 1 0 1 3 1 -3 1 5 1 0 1 2 1 1 2 0 1 1 2 0 3 3 1 -3 1 0 2 3 1 -3 1 1 1 -6 1 -1 1 -4 1 1 1 -4 1 -2 1 -1 1 1 1 -2 1 -1 1 0 2 5 1 0 1 5 1 0 1 3 1 1 1 2 1 0 1 1 1 0 1 1 1 0 2 3 1 -3 1 0 1 1 1 0 1 1 2 -1 2 1 2 -1 2 1 2 -2 1 2 1 -3 1 0 1 1 1 2 1 -1 1 0 1 2 1 -1 1 3 1 1 1 -1 2 1 2 -2 1 0 1 -1 1 1 1 0 1 3 1 -3 1 1 1 -1 1 1 1 -1 1 1 1 2 1 0 1 3 1 1 1 0 2 1 2 4 1 2 3 0 1 2 1 0 1 4 1 0 1 3 1 2 1 -5 1 -11 1 -7 1 -8 1 -6 1 -10 1 -7 1 -9 1 -8 1 -11 1 -9 1 -10 1 0 1152"), folds: vec![0; 1296], came: vec![0; 1296], struck: vec![0; 1296], arriving: vec![0; 1296], took: vec![0; 1296], gave: vec![0; 1296], offer: vec![0; 1296], x_n: vec![0; 1296], x_polarity: vec![0; 1296], x_charge: vec![0; 1296], arriving_polarity: vec![0; 1296], put_polarity: vec![0; 1296], wrote_polarity: vec![0; 1296], arriving_charge: vec![0; 1296], put_charge: vec![0; 1296], wrote_charge: vec![0; 1296], arriving_bounced: vec![0; 1296], put_bounced: vec![0; 1296], wrote_bounced: vec![0; 1296], flip_polarity: vec![0; 12], flip_charge: vec![0; 12], there: unpacked("1 12 0 96"), source: unpacked("-1 12 0 31 1 1 0 2 1 2 0 1 1 1 0 5 -1 1 0 2 -1 2 0 2 1 1 0 1 1 1 0 2 1 2 0 4 -1 2 0 1 -1 1 0 3 -1 1 0 1 1 2 0 1 1 1 0 5 -1 1 0 2 -1 2 0 1 -1 1 0 10"), into: unpacked("-1 12 0 96"), density: unpacked("1 12 0 96"), met: vec![0; 108], made: vec![0; 108], made_at: vec![0; 108], grew_n: vec![0; 108], folded_at: vec![0; 108], last: vec![0; 108], newest: vec![0; 108], returning: vec![0; 108], lose: vec![0; 108], best: vec![0; 108], pick: vec![0; 108], landing: vec![0; 108], landing2: vec![0; 108], body_next: unpacked("-1 12 0 31 47 1 0 2 48 1 50 1 0 1 62 1 0 5 -47 1 0 2 -48 1 -50 1 0 1 1 1 65 1 0 1 68 1 0 2 69 1 80 1 0 4 -63 1 -65 1 0 1 -68 1 0 2 14 1 -80 1 0 1 84 1 86 1 0 7 -83 1 0 2 -84 1 -86 1 0 12"), body_next_new: vec![0; 108], fired: vec![0; 108], dropped: vec![0; 1296], momentum: vec![0; 3], hold_p: vec![0; 3], was_p: vec![0; 3], owed_p: vec![0; 3], room_s: vec![0; 2], advance: vec![0; 3], turn_p: vec![0; 3], moved: vec![0; 1], stand: unpacked("1024 1"), going: vec![0; 1], blocked: vec![0; 1], against: vec![0; 1], swing: vec![0; 1], on: vec![0; 1], body_head: unpacked("43 1"), body_size: unpacked("13 1"), gate: unpacked("1 12"), across: unpacked("191 1 1090 1 225 1 44 1 1267 1 402 1 1121 1 256 1 195 1 1094 1 229 1 48 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 -1248 1 48 1 264 1 -1068 1 228 1 -1068 1 228 2 -1284 1 12 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 2 264 1 228 5 12 2 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 1 -1248 1 264 1 228 1 -1068 1 228 1 -1068 1 228 1 12 1 -1284 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4"), opposite: unpacked("11 1 10 1 9 1 8 1 7 1 6 1 5 1 4 1 3 1 2 1 1 1 0 1 12 1284"), unit: unpacked("-181 2 0 1 -181 1 0 1 -181 2 0 1 181 1 -181 1 181 1 0 1 181 1 0 1 -181 1 181 1 -181 1 362 1 181 2 -362 1 181 1 0 1 181 2 0 1 181 3 -362 1 181 1 -181 1 362 1 181 1 0 1 -181 1"), offset: unpacked("-1 2 0 1 -1 1 0 1 -1 2 0 1 1 1 -1 1 1 1 0 1 1 1 0 1 -1 1 1 1 -1 1 2 1 1 2 -2 1 1 1 0 1 1 2 0 1 1 3 -2 1 1 1 -1 1 2 1 1 1 0 1 -1 1"), bright: unpacked("1073741824 12"), mass: unpacked("5111808 1"), weighs: unpacked("5111808 1"), moves: vec![0; 1], choose_polarity: unpacked("1 1 -1 1 1 2 -1 1 1 1 -1 1 1 2 -1 1 1 2"), choose_charge: unpacked("1 12") };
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
    rule1_land(&mut x);
    rule1_xland(&mut x);
    rule1_xback(&mut x);
    rule1_xdrop(&mut x);
    rule1_xclear(&mut x);
    rule2(&mut x);
    rule3(&mut x);
    rule3_done(&mut x);
    rule3_hand(&mut x);
    rule3_handdone(&mut x);
    rule3_lose(&mut x);
    rule3_return(&mut x);
    rule3_held(&mut x);
    rule3_newest(&mut x);
    rule3_last(&mut x);
    rule3_there(&mut x);
    rule4(&mut x);
    rule4_done(&mut x);
    rule5(&mut x);
    rule5_room(&mut x);
    rule5_claim(&mut x);
    rule5_ahead(&mut x);
    rule5_side(&mut x);
    rule5_claim2(&mut x);
    rule5_ahead2(&mut x);
    rule5_step(&mut x);
    rule5_land(&mut x);
    rule5_lose(&mut x);
    rule5_return(&mut x);
    rule5_held(&mut x);
    rule5_newest(&mut x);
    rule5_last(&mut x);
    rule5_moved(&mut x);
    rule5_turned(&mut x);
    x.tick += 1;
  }
  let mut hash = 0;
  for list in [&x.active, &x.folds, &x.into, &x.source] { for v in list.iter() { hash = mixed(hash, *v); } }
  println!("{{\"ticks\":{},\"hash\":{},\"active\":{},\"folds\":{},\"met\":{},\"made\":{}}}", TICKS, hash, x.active.iter().map(|v| *v as i64).sum::<i64>(), x.folds.iter().map(|v| *v as i64).sum::<i64>(), x.met.iter().map(|v| *v as i64).sum::<i64>(), x.made.iter().map(|v| *v as i64).sum::<i64>());
}

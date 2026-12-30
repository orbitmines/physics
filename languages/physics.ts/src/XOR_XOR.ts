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
const P = 108, W = 12, S = 1, WAYS = 12, FINE = 1, seed = 1, ticks = 20
let tick = 0
function unpacked(text: string, length: number) {
  const out = new Int32Array(length), xs = text.split(' ').map(Number); let i = 0
  for (let k = 0; k < xs.length; k += 2) for (let c = 0; c < xs[k + 1]; c++, i++) out[i] = xs[k] + (i >= W ? out[i - W] : 0)
  return out
}
const active = unpacked('1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 1 2 0 1 -1 1 0 8 -1 3 0 4 1 1 0 3 1 1 0 1 1 1 0 5 -1 1 0 3 -1 1 0 4 1 1 0 2 1 3 -1 1 0 2 -1 1 0 1 1 1 -1 1 0 2 -1 1 0 2 1 1 0 6 1 1 0 3 -1 2 1 1 0 2 1 1 -1 1 0 1 -1 1 0 5 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 2 1 1 0 3 -1 1 0 2 1 1 0 2 -1 1 0 3 -1 2 0 3 -1 1 0 3 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 5 1 1 -1 1 0 1 1 1 -1 1 0 1 -1 1 0 1 1 1 0 3 -1 1 0 1 -1 2 0 3 1 1 -1 1 1 1 0 1 1 1 0 3 1 4 -1 1 0 1 -1 1 0 1 -1 1 0 2 1 1 -1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 5 1 1 0 7 1 2 0 2 -1 1 0 4 1 1 0 1 1 1 -1 2 1 1 0 6 -1 1 0 1 -1 1 0 2 -1 2 0 2 1 1 0 11 -1 1 0 7 1 1 0 4 1 1 0 1 1 1 0 4 -1 1 0 2 1 2 0 1 1 1 0 8 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 1 1 -1 1 0 3 -1 1 0 4 1 1 0 1 -1 1 1 2 0 5 1 1 0 1 -1 2 0 1 -1 2 0 1 1 1 0 9 1 1 0 1 -1 1 1 2 0 1 -1 1 0 5 -1 1 0 2 -1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 1 1 1 0 1 -1 2 0 3 1 2 0 2 1 1 0 1 -1 1 0 2 1 1 0 2 -1 1 0 2 1 1 -1 2 0 3 -1 1 0 2 1 1 0 1 1 1 0 4 1 1 0 5 -1 3 0 3 -1 1 0 4 -1 1 1 2 0 4 1 2 0 1 1 2 0 1 -1 2 1 4 -1 2 0 1 -1 2 1 1 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 1 1 0 2 -1 1 0 4 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 0 3 1 3 0 2 -1 2 1 1 0 4 -1 3 0 1 1 1 0 1 1 1 -1 1 0 2 1 1 0 3 1 1 0 1 -1 1 0 4 1 1 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 1 1 0 5 1 2 0 1 -1 1 0 2 -1 1 0 5 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1', 1296)
const polarity = unpacked('1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 -1 2 -2 1 -1 1 0 6 -2 1 0 1 1 3 0 4 -1 1 0 3 -1 1 0 1 -1 1 0 5 1 1 0 3 1 1 0 4 -1 1 0 2 -1 3 1 1 0 2 1 1 0 1 -1 1 1 1 0 2 1 1 0 2 -1 1 0 6 -1 1 0 3 1 3 0 2 1 2 0 1 1 1 0 2 2 1 0 2 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 1 -2 1 -1 1 0 1 -2 2 -1 1 0 2 -1 1 0 2 -1 1 0 3 1 2 0 3 1 1 0 3 1 2 0 3 -1 2 0 1 -1 1 0 1 -1 1 0 5 -1 1 1 1 0 1 -1 1 1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 1 1 2 0 3 -1 1 1 1 -1 1 0 1 -1 1 0 3 -1 4 1 1 0 1 1 1 0 1 1 1 0 2 1 2 2 1 1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 4 -2 1 -1 1 0 7 -1 2 0 2 1 1 0 4 -1 1 0 1 -1 1 1 2 -1 1 0 6 1 1 0 1 1 1 0 2 1 2 0 2 -1 1 0 11 1 1 0 7 -1 1 0 4 -1 1 0 1 -1 1 0 4 1 1 0 2 1 2 2 1 1 1 2 1 0 7 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 -1 2 0 3 -1 1 0 4 -1 1 -2 1 1 1 -1 2 0 5 -1 1 0 1 1 2 0 1 1 2 0 1 -1 1 0 9 -1 1 0 1 1 1 -1 2 0 1 1 1 0 5 1 1 0 2 1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 2 -2 1 -1 2 0 3 -1 2 0 2 -1 1 0 1 1 1 0 2 -1 1 0 2 1 1 0 2 -1 1 1 2 0 3 1 1 0 2 -1 1 0 1 -1 1 0 4 -1 1 0 5 1 3 0 3 1 1 0 4 1 1 -1 2 0 4 -1 2 0 1 -1 2 0 1 1 8 0 1 1 3 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 -1 1 -2 1 0 1 -1 1 -2 1 0 3 -1 1 0 3 1 1 0 1 -1 1 0 1 1 1 0 3 -1 3 0 2 1 2 -1 1 0 4 1 3 0 1 -1 1 0 1 -1 1 1 1 0 2 -1 1 0 3 -1 1 0 1 1 1 0 4 -1 1 1 1 0 3 1 1 0 1 -1 1 0 1 1 1 -1 1 0 5 1 2 0 1 1 1 0 2 1 1 0 1 2 1 0 3 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1', 1296)
const charge = unpacked('1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 1 2 0 1 -1 1 0 8 -1 3 0 4 1 1 0 3 1 1 0 1 1 1 0 5 -1 1 0 3 -1 1 0 4 1 1 0 2 1 3 -1 1 0 2 -1 1 0 1 1 1 -1 1 0 2 -1 1 0 2 1 1 0 6 1 1 0 3 -1 2 1 1 0 2 1 1 -1 1 0 1 -1 1 0 5 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 2 1 1 0 3 -1 1 0 2 1 1 0 2 -1 1 0 3 -1 2 0 3 -1 1 0 3 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 5 1 1 -1 1 0 1 1 1 -1 1 0 1 -1 1 0 1 1 1 0 3 -1 1 0 1 -1 2 0 3 1 1 -1 1 1 1 0 1 1 1 0 3 1 4 -1 1 0 1 -1 1 0 1 -1 1 0 2 1 1 -1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 5 1 1 0 7 1 2 0 2 -1 1 0 4 1 1 0 1 1 1 -1 2 1 1 0 6 -1 1 0 1 -1 1 0 2 -1 2 0 2 1 1 0 11 -1 1 0 7 1 1 0 4 1 1 0 1 1 1 0 4 -1 1 0 2 1 2 0 1 1 1 0 8 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 1 1 -1 1 0 3 -1 1 0 4 1 1 0 1 -1 1 1 2 0 5 1 1 0 1 -1 2 0 1 -1 2 0 1 1 1 0 9 1 1 0 1 -1 1 1 2 0 1 -1 1 0 5 -1 1 0 2 -1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 1 1 1 0 1 -1 2 0 3 1 2 0 2 1 1 0 1 -1 1 0 2 1 1 0 2 -1 1 0 2 1 1 -1 2 0 3 -1 1 0 2 1 1 0 1 1 1 0 4 1 1 0 5 -1 3 0 3 -1 1 0 4 -1 1 1 2 0 4 1 2 0 1 1 2 0 1 -1 2 1 4 -1 2 0 1 -1 2 1 1 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 1 1 0 2 -1 1 0 4 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 0 3 1 3 0 2 -1 2 1 1 0 4 -1 3 0 1 1 1 0 1 1 1 -1 1 0 2 1 1 0 3 1 1 0 1 -1 1 0 4 1 1 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 1 1 0 5 1 2 0 1 -1 1 0 2 -1 1 0 5 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1', 1296)
const bounced = new Int32Array(1296)
const trade_of = unpacked('0 1 3 1 1 1 2 1 0 1 6 1 3 1 4 1 0 1 7 1 3 1 5 1 0 1 5 1 3 2 0 1 3 1 -2 1 4 1 0 1 3 1 -1 1 3 1 0 1 3 1 -3 1 5 1 0 1 2 1 1 2 0 1 1 2 0 3 3 1 -3 1 0 2 3 1 -3 1 1 1 -6 1 -1 1 -4 1 1 1 -4 1 -2 1 -1 1 1 1 -2 1 -1 1 0 2 5 1 0 1 5 1 0 1 3 1 1 1 2 1 0 1 1 1 0 1 1 1 0 2 3 1 -3 1 0 1 1 1 0 1 1 2 -1 2 1 2 -1 2 1 2 -2 1 2 1 -3 1 0 1 1 1 2 1 -1 1 0 1 2 1 -1 1 3 1 1 1 -1 2 1 2 -2 1 0 1 -1 1 1 1 0 1 3 1 -3 1 1 1 -1 1 1 1 -1 1 1 1 2 1 0 1 3 1 1 1 0 2 1 2 4 1 2 3 0 1 2 1 0 1 4 1 0 1 3 1 2 1 -5 1 -11 1 -7 1 -8 1 -6 1 -10 1 -7 1 -9 1 -8 1 -11 1 -9 1 -10 1 0 1152', 1296)
const folds = new Int32Array(1296)
const came = new Int32Array(1296)
const struck = new Int32Array(1296)
const arriving = new Int32Array(1296)
const took = new Int32Array(1296)
const gave = new Int32Array(1296)
const offer = new Int32Array(1296)
const x_n = new Int32Array(1296)
const x_polarity = new Int32Array(1296)
const x_charge = new Int32Array(1296)
const arriving_polarity = new Int32Array(1296)
const put_polarity = new Int32Array(1296)
const wrote_polarity = new Int32Array(1296)
const arriving_charge = new Int32Array(1296)
const put_charge = new Int32Array(1296)
const wrote_charge = new Int32Array(1296)
const arriving_bounced = new Int32Array(1296)
const put_bounced = new Int32Array(1296)
const wrote_bounced = new Int32Array(1296)
const flip_polarity = new Int32Array(12)
const flip_charge = new Int32Array(12)
const there = unpacked('1 12 0 96', 108)
const source = unpacked('-1 12 0 31 1 1 0 2 1 2 0 1 1 1 0 5 -1 1 0 2 -1 2 0 2 1 1 0 1 1 1 0 2 1 2 0 4 -1 2 0 1 -1 1 0 3 -1 1 0 1 1 2 0 1 1 1 0 5 -1 1 0 2 -1 2 0 1 -1 1 0 10', 108)
const into = unpacked('-1 12 0 96', 108)
const density = unpacked('1 12 0 96', 108)
const met = new Int32Array(108)
const made = new Int32Array(108)
const made_at = new Int32Array(108)
const grew_n = new Int32Array(108)
const folded_at = new Int32Array(108)
const last = new Int32Array(108)
const newest = new Int32Array(108)
const returning = new Int32Array(108)
const lose = new Int32Array(108)
const best = new Int32Array(108)
const pick = new Int32Array(108)
const landing = new Int32Array(108)
const landing2 = new Int32Array(108)
const body_next = unpacked('-1 12 0 31 47 1 0 2 48 1 50 1 0 1 62 1 0 5 -47 1 0 2 -48 1 -50 1 0 1 1 1 65 1 0 1 68 1 0 2 69 1 80 1 0 4 -63 1 -65 1 0 1 -68 1 0 2 14 1 -80 1 0 1 84 1 86 1 0 7 -83 1 0 2 -84 1 -86 1 0 12', 108)
const body_next_new = new Int32Array(108)
const fired = new Int32Array(108)
const dropped = new Int32Array(1296)
const momentum = new Int32Array(3)
const hold_p = new Int32Array(3)
const was_p = new Int32Array(3)
const owed_p = new Int32Array(3)
const room_s = new Int32Array(2)
const advance = new Int32Array(3)
const turn_p = new Int32Array(3)
const moved = new Int32Array(1)
const stand = unpacked('1024 1', 1)
const going = new Int32Array(1)
const blocked = new Int32Array(1)
const against = new Int32Array(1)
const swing = new Int32Array(1)
const on = new Int32Array(1)
const body_head = unpacked('43 1', 1)
const body_size = unpacked('13 1', 1)
const gate = unpacked('1 12', 12)
const across = unpacked('191 1 1090 1 225 1 44 1 1267 1 402 1 1121 1 256 1 195 1 1094 1 229 1 48 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 -1248 1 48 1 264 1 -1068 1 228 1 -1068 1 228 2 -1284 1 12 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 2 264 1 228 5 12 2 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 1 -1248 1 264 1 228 1 -1068 1 228 1 -1068 1 228 1 12 1 -1284 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4', 1296)
const opposite = unpacked('11 1 10 1 9 1 8 1 7 1 6 1 5 1 4 1 3 1 2 1 1 1 0 1 12 1284', 1296)
const unit = unpacked('-181 2 0 1 -181 1 0 1 -181 2 0 1 181 1 -181 1 181 1 0 1 181 1 0 1 -181 1 181 1 -181 1 362 1 181 2 -362 1 181 1 0 1 181 2 0 1 181 3 -362 1 181 1 -181 1 362 1 181 1 0 1 -181 1', 36)
const offset = unpacked('-1 2 0 1 -1 1 0 1 -1 2 0 1 1 1 -1 1 1 1 0 1 1 1 0 1 -1 1 1 1 -1 1 2 1 1 2 -2 1 1 1 0 1 1 2 0 1 1 3 -2 1 1 1 -1 1 2 1 1 1 0 1 -1 1', 36)
const bright = unpacked('1073741824 12', 12)
const mass = unpacked('5111808 1', 1)
const weighs = unpacked('5111808 1', 1)
const moves = new Int32Array(1)
const choose_polarity = unpacked('1 1 -1 1 1 2 -1 1 1 1 -1 1 1 2 -1 1 1 2', 12)
const choose_charge = unpacked('1 12', 12)
/* The same draw for the same tick, rule and place, on any machine: nothing is kept between draws. */
function mix(h: number) { h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return h ^ (h >>> 16) }
function rnd(k: number, i: number) { return mix(mix(mix(seed + Math.imul(tick, 0x9e3779b1)) + Math.imul(k, 0x85ebca77)) ^ Math.imul(i, 0xc2b2ae3d)) >>> 1 }
function mixed(h: number, v: number) { return mix(h ^ Math.imul(v, 0x9e3779b1)) >>> 1 }
/* The whole part of a square root. */
function root(x: number) { if (x < 2) return x; let a = x, b = (x >> 1) + 1; while (b < a) { a = b; b = (a + ((x / a) | 0)) >> 1 } return a }

function begin() {
  for (let s = 0; s < S; s++) {
    on[s] = 1
  }
}

function rule0() {
  for (let r = 0; r < P * W; r++) {
    let o = across[r]
    if ((o > r)) {
      if (((there[((r / W) | 0)] === 1) && (there[((o / W) | 0)] === 1))) {
        let flip = (rnd(31, r) % 2)
        let a = ((flip === 0) ? r : o)
        let b = ((flip === 0) ? o : r)
        if (((active[a] > 0) && (active[b] > 0))) {
          if ((polarity[a] === polarity[b])) {
            put_bounced[a] += 1
            wrote_bounced[a] += 1
            put_bounced[b] += 1
            wrote_bounced[b] += 1
            let v0 = across[a]
            if ((v0 >= 0)) {
              let v1 = ((v0 / W) | 0)
              if ((there[v1] !== 1)) {
                there[v1] = 2
              } else {
                grew_n[v1] += 1
                let v2 = v1
                for (let i = 0; i < 64; i++) {
                  if ((v2 >= 0)) {
                    density[v2] += 1
                    v2 = into[v2]
                  }
                }
              }
            }
          } else {
            if (((charge[a] + charge[b]) === 0)) {
              took[a] += 1
              took[b] += 1
              let v3 = opposite[a]
              if (!(active[v3] > 0)) {
                let v4 = opposite[a]
                let v5 = across[v4]
                if ((v5 >= 0)) {
                  let v6 = ((v5 / W) | 0)
                  if ((there[v6] !== 1)) {
                    there[v6] = 2
                  } else {
                    grew_n[v6] += 1
                    let v7 = v6
                    for (let i = 0; i < 64; i++) {
                      if ((v7 >= 0)) {
                        density[v7] += 1
                        v7 = into[v7]
                      }
                    }
                  }
                }
              }
              let v8 = opposite[b]
              if (!(active[v8] > 0)) {
                let v9 = opposite[b]
                let v10 = across[v9]
                if ((v10 >= 0)) {
                  let v11 = ((v10 / W) | 0)
                  if ((there[v11] !== 1)) {
                    there[v11] = 2
                  } else {
                    grew_n[v11] += 1
                    let v12 = v11
                    for (let i = 0; i < 64; i++) {
                      if ((v12 >= 0)) {
                        density[v12] += 1
                        v12 = into[v12]
                      }
                    }
                  }
                }
              }
              let v13 = ((a / W) | 0)
              let v14 = ((b / W) | 0)
              folds[a] += 1
              struck[a] = (tick + 1)
              met[v13] += 1
              met[v14] += 1
              if (((into[v13] < 0) && (into[v14] < 0))) {
                offer[a] = (1 + rnd(30, r))
              }
            } else {
              put_bounced[a] += 1
              wrote_bounced[a] += 1
              put_bounced[b] += 1
              wrote_bounced[b] += 1
              let v15 = across[a]
              if ((v15 >= 0)) {
                let v16 = ((v15 / W) | 0)
                if ((there[v16] !== 1)) {
                  there[v16] = 2
                } else {
                  grew_n[v16] += 1
                  let v17 = v16
                  for (let i = 0; i < 64; i++) {
                    if ((v17 >= 0)) {
                      density[v17] += 1
                      v17 = into[v17]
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

function rule0_there() {
  for (let n = 0; n < P; n++) {
    if ((there[n] === 2)) {
      there[n] = 1
    }
  }
}

function rule0_done() {
  for (let r = 0; r < P * W; r++) {
    if (((took[r] > 0) || (gave[r] > 0))) {
      active[r] = ((took[r] > 0) ? 0 : 1)
      took[r] = 0
      gave[r] = 0
    }
    if ((wrote_polarity[r] > 0)) {
      polarity[r] = Math.max((-1), Math.min(1, put_polarity[r]))
      put_polarity[r] = 0
      wrote_polarity[r] = 0
    }
    if ((wrote_charge[r] > 0)) {
      charge[r] = Math.max((-1), Math.min(1, put_charge[r]))
      put_charge[r] = 0
      wrote_charge[r] = 0
    }
    if ((wrote_bounced[r] > 0)) {
      bounced[r] = Math.max(0, Math.min(1, put_bounced[r]))
      put_bounced[r] = 0
      wrote_bounced[r] = 0
    }
    if ((active[r] === 0)) {
      polarity[r] = 0
    }
    if ((active[r] === 0)) {
      charge[r] = 0
    }
    if ((active[r] === 0)) {
      bounced[r] = 0
    }
  }
}

function rule0_coin() {
  for (let r = 0; r < P * W; r++) {
    if ((offer[r] > 0)) {
      let u = ((r / W) | 0)
      let v = ((across[r] / W) | 0)
      if ((u !== v)) {
        best[u] = Math.max(best[u], offer[r])
        best[v] = Math.max(best[v], offer[r])
      }
    }
  }
}

function rule0_pick() {
  for (let r = 0; r < P * W; r++) {
    if ((offer[r] > 0)) {
      let u = ((r / W) | 0)
      let v = ((across[r] / W) | 0)
      if ((best[u] === offer[r])) {
        pick[u] = Math.max(pick[u], (r + 1))
      }
      if ((best[v] === offer[r])) {
        pick[v] = Math.max(pick[v], (r + 1))
      }
    }
  }
}

function rule0_take() {
  for (let n = 0; n < P; n++) {
    let r = (pick[n] - 1)
    if ((r >= 0)) {
      let u = ((r / W) | 0)
      let v = ((across[r] / W) | 0)
      if ((((n === u) && (pick[v] === (r + 1))) && (u !== v))) {
        let body = source[v]
        let free = 1
        if ((body >= 0)) {
          free = 0
          if ((source[u] !== body)) {
            let dd = (r - (((r / W) | 0) * W))
            momentum[(body * 3)] -= offset[(dd * 3)]
            momentum[((body * 3) + 1)] -= offset[((dd * 3) + 1)]
            momentum[((body * 3) + 2)] -= offset[((dd * 3) + 2)]
          }
        }
        if ((free === 1)) {
          landing[n] = (v + 1)
        }
      }
    }
  }
}

function rule0_fold() {
  for (let n = 0; n < P; n++) {
    let v = (landing[n] - 1)
    if ((v >= 0)) {
      into[v] = n
      folded_at[v] = tick
      density[n] += density[v]
      if ((source[v] >= 0)) {
        source[n] = source[v]
        source[v] = (-1)
      }
    }
  }
}

function rule0_clear() {
  for (let n = 0; n < P; n++) {
    best[n] = 0
    pick[n] = 0
    landing[n] = 0
  }
}

function rule0_offered() {
  for (let r = 0; r < P * W; r++) {
    offer[r] = 0
  }
}

function rule0_held() {
  for (let n = 0; n < P; n++) {
    last[n] = 0
    newest[n] = 0
  }
}

function rule0_newest() {
  for (let n = 0; n < P; n++) {
    let k = into[n]
    if ((k >= 0)) {
      newest[k] = Math.max(newest[k], (folded_at[n] + 1))
    }
  }
}

function rule0_last() {
  for (let n = 0; n < P; n++) {
    let k = into[n]
    if ((k >= 0)) {
      if ((newest[k] === (folded_at[n] + 1))) {
        last[k] = Math.max(last[k], (n + 1))
      }
    }
  }
}

function rule1() {
  for (let r = 0; r < P * W; r++) {
    if ((there[((r / W) | 0)] === 1)) {
      if ((active[r] > 0)) {
        let v0 = ((bounced[r] === 1) ? 1 : 0)
        let v1 = opposite[r]
        let v2 = across[v1]
        let v3 = ((v2 >= 0) ? opposite[Math.max(v2, 0)] : (-1))
        let v5 = ((r / W) | 0)
        let v6 = (r - (v5 * W))
        let v4 = r
        if ((charge[r] !== 0)) {
          let v7 = 0
          let v8 = 0
          let v9 = 0
          for (let v14 = 0; v14 < W; v14++) {
            let v13 = ((v5 * W) + v14)
            if (((v14 !== v6) && (active[v13] > 0))) {
              if ((0 === 1)) {
                v9 = (v9 + (polarity[v13] * 256))
              } else {
                v7 = (v7 + (polarity[v13] * unit[(v14 * 3)]))
                v8 = (v8 + (polarity[v13] * unit[((v14 * 3) + 1)]))
                v9 = (v9 + (polarity[v13] * unit[((v14 * 3) + 2)]))
              }
            }
          }
          let v10 = root((((v7 * v7) + (v8 * v8)) + (v9 * v9)))
          if (((rnd(32, r) % 256) < v10)) {
            let ux = unit[(v6 * 3)]
            let uy = unit[((v6 * 3) + 1)]
            let uz = unit[((v6 * 3) + 2)]
            let cx = (charge[r] * ((uy * v9) - (uz * v8)))
            let cy = (charge[r] * ((uz * v7) - (ux * v9)))
            let cz = (charge[r] * ((ux * v8) - (uy * v7)))
            let v11 = (-100000)
            let v12 = 0
            let v15 = 0
            for (let e2 = 0; e2 < W; e2++) {
              let ex = unit[(e2 * 3)]
              let ey = unit[((e2 * 3) + 1)]
              let ez = unit[((e2 * 3) + 2)]
              let over = (((ex * cx) + (ey * cy)) + (ez * cz))
              let along = (((ex * ux) + (ey * uy)) + (ez * uz))
              if ((((e2 !== v6) && (over > 0)) && (across[((v5 * W) + e2)] >= 0))) {
                if (((along > v11) || ((along === v11) && (over > v12)))) {
                  v11 = along
                  v12 = over
                  v4 = ((v5 * W) + e2)
                  v15 = 1
                } else {
                  if (((along === v11) && (over === v12))) {
                    v15 = (v15 + 1)
                    if (((rnd(33, ((r * W) + e2)) % v15) === 0)) {
                      v4 = ((v5 * W) + e2)
                    }
                  }
                }
              }
            }
          }
        }
        let v16 = across[v4]
        let v17 = ((v16 >= 0) ? opposite[Math.max(v16, 0)] : (-1))
        let v18 = ((v0 === 1) ? v3 : v17)
        if ((v18 >= 0)) {
          arriving[v18] += active[r]
          came[v18] = Math.max(came[v18], (r + 1))
          arriving_polarity[v18] += polarity[r]
          arriving_charge[v18] += charge[r]
          let v19 = ((v18 / W) | 0)
          if ((there[v19] !== 1)) {
            there[v19] = 2
          }
        }
      }
    }
  }
}

function rule1_there() {
  for (let n = 0; n < P; n++) {
    if ((there[n] === 2)) {
      there[n] = 1
    }
  }
}

function rule1_land() {
  for (let r = 0; r < P * W; r++) {
    active[r] = Math.min(arriving[r], 1)
    let an_ = arriving[r]
    let ap_ = arriving_polarity[r]
    let aq_ = arriving_charge[r]
    polarity[r] = ((active[r] > 0) ? Math.max((-1), Math.min(1, arriving_polarity[r])) : 0)
    x_polarity[r] = ((active[r] > 0) ? (arriving_polarity[r] - polarity[r]) : 0)
    arriving_polarity[r] = 0
    if ((polarity[r] === 0)) {
      active[r] = 0
    }
    charge[r] = ((active[r] > 0) ? Math.max((-1), Math.min(1, arriving_charge[r])) : 0)
    x_charge[r] = ((active[r] > 0) ? (arriving_charge[r] - charge[r]) : 0)
    arriving_charge[r] = 0
    bounced[r] = 0
    x_n[r] = ((x_polarity[r] > 0) ? x_polarity[r] : (0 - x_polarity[r]))
    if ((an_ >= 2)) {
      let pa_ = ((ap_ > 0) ? ap_ : (0 - ap_))
      let qa_ = ((aq_ > 0) ? aq_ : (0 - aq_))
      let m_ = ((pa_ > qa_) ? pa_ : qa_)
      if ((((m_ - pa_) % 2) !== 0)) {
        m_ = (m_ + 1)
      }
      if ((m_ === 0)) {
        active[r] = 0
        polarity[r] = 0
        charge[r] = 0
        x_polarity[r] = 0
        x_charge[r] = 0
        x_n[r] = 0
      } else {
        active[r] = 1
        polarity[r] = ((ap_ > 0) ? 1 : ((ap_ < 0) ? (-1) : (((rnd(4091, r) % 2) === 0) ? 1 : (-1))))
        let cs_ = ((aq_ > 0) ? 1 : ((aq_ < 0) ? (-1) : 0))
        charge[r] = ((qa_ === m_) ? cs_ : (((rnd(4092, r) % 2) === 0) ? cs_ : 0))
        x_polarity[r] = (ap_ - polarity[r])
        x_charge[r] = (aq_ - charge[r])
        x_n[r] = (m_ - 1)
      }
    }
    arriving[r] = 0
  }
}

function rule1_xland() {
  for (let n = 0; n < P; n++) {
    for (let d = 0; d < W; d++) {
      let o = ((n * W) + d)
      if ((x_n[o] > 0)) {
        let pr_ = x_polarity[o]
        let qr_ = x_charge[o]
        let left_ = x_n[o]
        for (let j = 0; j < W; j++) {
          if ((left_ > 0)) {
            let k = 0
            let to = (-1)
            for (let e = 0; e < W; e++) {
              let t = ((n * W) + e)
              if (((active[t] === 0) && (across[t] >= 0))) {
                k = (k + 1)
                if (((rnd((4093 + j), ((o * W) + e)) % k) === 0)) {
                  to = t
                }
              }
            }
            if ((to >= 0)) {
              active[to] = 1
              polarity[to] = ((pr_ < 0) ? (-1) : 1)
              pr_ = (pr_ - polarity[to])
              charge[to] = ((qr_ > 0) ? 1 : ((qr_ < 0) ? (-1) : 0))
              qr_ = (qr_ - charge[to])
              left_ = (left_ - 1)
            }
          }
        }
        x_n[o] = left_
        x_polarity[o] = pr_
        x_charge[o] = qr_
      }
    }
  }
}

function rule1_xback() {
  for (let r = 0; r < P * W; r++) {
    let xb_ = across[r]
    if ((xb_ >= 0)) {
      let o = opposite[xb_]
      if (((x_n[o] > 0) && (active[r] === 0))) {
        active[r] = 1
        polarity[r] = ((x_polarity[o] < 0) ? (-1) : 1)
        x_polarity[o] -= polarity[r]
        charge[r] = ((x_charge[o] > 0) ? 1 : ((x_charge[o] < 0) ? (-1) : 0))
        x_charge[o] -= charge[r]
        x_n[o] -= 1
      }
    }
  }
}

function rule1_xdrop() {
  for (let r = 0; r < P * W; r++) {
    if ((x_n[r] > 0)) {
      dropped[r] += x_n[r]
    }
  }
}

function rule1_xclear() {
  for (let r = 0; r < P * W; r++) {
    x_n[r] = 0
    x_polarity[r] = 0
    x_charge[r] = 0
  }
}

function rule2() {
  for (let n = 0; n < P; n++) {
    if ((there[n] === 1)) {
      let off = (rnd(60, n) % 33)
      let pick = (rnd(61, n) % 16)
      let st = 1
      if (((pick % 8) === 0)) {
        st = 1
      }
      if (((pick % 8) === 1)) {
        st = 4
      }
      if (((pick % 8) === 2)) {
        st = 7
      }
      if (((pick % 8) === 3)) {
        st = 10
      }
      if (((pick % 8) === 4)) {
        st = 14
      }
      if (((pick % 8) === 5)) {
        st = 17
      }
      if (((pick % 8) === 6)) {
        st = 20
      }
      if (((pick % 8) === 7)) {
        st = 25
      }
      for (let j = 0; j < 33; j++) {
        let k = (((j * st) + off) % 33)
        if ((pick >= 8)) {
          k = ((33 - 1) - k)
        }
        let a = ((n * W) + trade_of[(k * 4)])
        let b = ((n * W) + trade_of[((k * 4) + 1)])
        let e = ((n * W) + trade_of[((k * 4) + 2)])
        let f = ((n * W) + trade_of[((k * 4) + 3)])
        if (((((active[a] > 0) && (active[b] > 0)) && (active[e] === 0)) && (active[f] === 0))) {
          if (((rnd(59, ((n * 33) + k)) % 2) === 0)) {
            active[a] = 0
            active[b] = 0
            active[e] = 1
            active[f] = 1
            polarity[e] = polarity[a]
            polarity[f] = polarity[b]
            polarity[a] = 0
            polarity[b] = 0
            charge[e] = charge[a]
            charge[f] = charge[b]
            charge[a] = 0
            charge[b] = 0
            bounced[e] = bounced[a]
            bounced[f] = bounced[b]
            bounced[a] = 0
            bounced[b] = 0
          }
        } else {
          if (((((active[a] === 0) && (active[b] === 0)) && (active[e] > 0)) && (active[f] > 0))) {
            if (((rnd(59, ((n * 33) + k)) % 2) === 0)) {
              active[a] = 1
              active[b] = 1
              active[e] = 0
              active[f] = 0
              polarity[a] = polarity[e]
              polarity[b] = polarity[f]
              polarity[e] = 0
              polarity[f] = 0
              charge[a] = charge[e]
              charge[b] = charge[f]
              charge[e] = 0
              charge[f] = 0
              bounced[a] = bounced[e]
              bounced[b] = bounced[f]
              bounced[e] = 0
              bounced[f] = 0
            }
          }
        }
      }
    }
  }
}

function rule3() {
  for (let n = 0; n < P; n++) {
    if (((there[n] === 1) && (1 === 1))) {
      let ok = 1
      let any = 0
      for (let d = 0; d < W; d++) {
        let r = ((n * W) + d)
        let b = opposite[r]
        if (((active[r] === 0) && (active[b] === 0))) {
          any = 1
          let q = across[r]
          if (((q >= 0) && (there[((q / W) | 0)] === 1))) {
            if ((active[opposite[q]] > 0)) {
              ok = 0
            }
          }
        }
      }
      if (((ok === 1) && (any === 1))) {
        for (let d = 0; d < W; d++) {
          let r = ((n * W) + d)
          let b = opposite[r]
          if (((active[r] === 0) && (active[b] === 0))) {
            let q = across[r]
            if (((q >= 0) && (there[((q / W) | 0)] === 1))) {
              gave[opposite[q]] += 1
              put_polarity[opposite[q]] += ((((rnd(78, Math.min(r, b)) % 2) === 0) ? 1 : (-1)) * ((r < b) ? 1 : (-1)))
            }
          }
        }
        if ((0 === 0)) {
          for (let v0 = 0; v0 < W; v0++) {
            let v1 = ((n * W) + v0)
            folds[v1] = 0
          }
          let v2 = ((into[n] < 0) ? (last[n] - 1) : n)
          if ((v2 >= 0)) {
            returning[v2] = 1
          } else {
            let v3 = (-1)
            for (let v4 = 0; v4 < W; v4++) {
              let v5 = ((n * W) + v4)
              let v6 = across[v5]
              if (((v3 < 0) && (v6 >= 0))) {
                let v7 = ((v6 / W) | 0)
                if ((there[v7] !== 1)) {
                  v3 = v7
                }
              }
            }
            if ((v3 >= 0)) {
              there[v3] = 2
            } else {
              density[n] += 1
            }
          }
          made[n] += 1
          made_at[n] = (tick + 1)
        }
        fired[n] = 1
      }
    }
  }
}

function rule3_done() {
  for (let r = 0; r < P * W; r++) {
    if ((gave[r] > 0)) {
      active[r] = 1
      gave[r] = 0
      charge[r] = 0
      bounced[r] = 0
      polarity[r] = ((put_polarity[r] > 0) ? 1 : ((put_polarity[r] < 0) ? (-1) : (((rnd(79, r) % 2) === 0) ? 1 : (-1))))
      put_polarity[r] = 0
    }
  }
}

function rule3_hand() {
  for (let n = 0; n < P; n++) {
    if ((fired[n] === 1)) {
      fired[n] = 0
      let v0 = 0
      for (let v1 = 0; v1 < W; v1++) {
        let v2 = ((n * W) + v1)
        let v3 = across[v2]
        let v4 = ((v3 >= 0) ? ((v3 / W) | 0) : (-1))
        if (((((v2 - (((v2 / W) | 0) * W)) >= WAYS) && !(active[v2] > 0)) && (v4 >= 0))) {
          v0 = (v0 + 1)
        }
      }
      let v5 = 0
      for (let v6 = 0; v6 < W; v6++) {
        let v7 = ((n * W) + v6)
        let v8 = across[v7]
        let v9 = ((v8 >= 0) ? ((v8 / W) | 0) : (-1))
        if (((!((v7 - (((v7 / W) | 0) * W)) >= WAYS) && !(active[v7] > 0)) && (v9 >= 0))) {
          v5 = (v5 + 1)
        }
      }
      let v10 = Math.min(v0, v5)
      let v11 = 0
      for (let v12 = 0; v12 < W; v12++) {
        let v13 = ((n * W) + v12)
        let v14 = across[v13]
        let v15 = ((v14 >= 0) ? ((v14 / W) | 0) : (-1))
        if (((((v13 - (((v13 / W) | 0) * W)) >= WAYS) && !(active[v13] > 0)) && (v15 >= 0))) {
          v11 = (v11 + 1)
        }
      }
      let v16 = (rnd(64, n) % Math.max(1, v11))
      let v17 = 0
      for (let v18 = 0; v18 < W; v18++) {
        let v19 = ((n * W) + v18)
        let v20 = across[v19]
        let v21 = ((v20 >= 0) ? ((v20 / W) | 0) : (-1))
        if (((!((v19 - (((v19 / W) | 0) * W)) >= WAYS) && !(active[v19] > 0)) && (v21 >= 0))) {
          v17 = (v17 + 1)
        }
      }
      let v22 = (rnd(65, n) % Math.max(1, v17))
      let v23 = 0
      for (let v24 = 0; v24 < W; v24++) {
        let v25 = ((n * W) + v24)
        let v26 = across[v25]
        let v27 = ((v26 >= 0) ? ((v26 / W) | 0) : (-1))
        if (((((v25 - (((v25 / W) | 0) * W)) >= WAYS) && !(active[v25] > 0)) && (v27 >= 0))) {
          if (((((v23 - v16) + v11) % Math.max(1, v11)) < v10)) {
            gave[v25] += 1
          }
          v23 = (v23 + 1)
        }
      }
      let v28 = 0
      for (let v29 = 0; v29 < W; v29++) {
        let v30 = ((n * W) + v29)
        let v31 = across[v30]
        let v32 = ((v31 >= 0) ? ((v31 / W) | 0) : (-1))
        if (((((v30 - (((v30 / W) | 0) * W)) >= WAYS) && !(active[v30] > 0)) && (v32 >= 0))) {
          if (((((v28 - v16) + v11) % Math.max(1, v11)) < v10)) {
            put_polarity[v30] += 1
            wrote_polarity[v30] += 1
          }
          v28 = (v28 + 1)
        }
      }
      let v33 = 0
      for (let v34 = 0; v34 < W; v34++) {
        let v35 = ((n * W) + v34)
        let v36 = across[v35]
        let v37 = ((v36 >= 0) ? ((v36 / W) | 0) : (-1))
        if (((!((v35 - (((v35 / W) | 0) * W)) >= WAYS) && !(active[v35] > 0)) && (v37 >= 0))) {
          if (((((v33 - v22) + v17) % Math.max(1, v17)) < v10)) {
            gave[v35] += 1
          }
          v33 = (v33 + 1)
        }
      }
      let v38 = (-1)
      let v39 = 0
      for (let v40 = 0; v40 < W; v40++) {
        let v41 = ((n * W) + v40)
        let v42 = across[v41]
        let v43 = ((v42 >= 0) ? ((v42 / W) | 0) : (-1))
        if (((!((v41 - (((v41 / W) | 0) * W)) >= WAYS) && !(active[v41] > 0)) && (v43 >= 0))) {
          if (((((v39 - v22) + v17) % Math.max(1, v17)) < v10)) {
            put_polarity[v41] += v38
            wrote_polarity[v41] += 1
          }
          v39 = (v39 + 1)
        }
      }
    }
  }
}

function rule3_handdone() {
  for (let r = 0; r < P * W; r++) {
    if (((took[r] > 0) || (gave[r] > 0))) {
      active[r] = ((took[r] > 0) ? 0 : 1)
      took[r] = 0
      gave[r] = 0
    }
    if ((wrote_polarity[r] > 0)) {
      polarity[r] = Math.max((-1), Math.min(1, put_polarity[r]))
      put_polarity[r] = 0
      wrote_polarity[r] = 0
    }
    if ((wrote_charge[r] > 0)) {
      charge[r] = Math.max((-1), Math.min(1, put_charge[r]))
      put_charge[r] = 0
      wrote_charge[r] = 0
    }
    if ((wrote_bounced[r] > 0)) {
      bounced[r] = Math.max(0, Math.min(1, put_bounced[r]))
      put_bounced[r] = 0
      wrote_bounced[r] = 0
    }
  }
}

function rule3_lose() {
  for (let n = 0; n < P; n++) {
    if ((returning[n] === 1)) {
      let k = into[n]
      let on = ((k >= 0) ? 1 : 0)
      for (let i = 0; i < 64; i++) {
        if ((on === 1)) {
          lose[k] += density[n]
          if (((returning[k] === 1) || (into[k] < 0))) {
            on = 0
          } else {
            k = into[k]
          }
        }
      }
    }
  }
}

function rule3_return() {
  for (let n = 0; n < P; n++) {
    density[n] -= lose[n]
    lose[n] = 0
    if ((returning[n] === 1)) {
      into[n] = (-1)
      returning[n] = 0
    }
  }
}

function rule3_held() {
  for (let n = 0; n < P; n++) {
    last[n] = 0
    newest[n] = 0
  }
}

function rule3_newest() {
  for (let n = 0; n < P; n++) {
    let k = into[n]
    if ((k >= 0)) {
      newest[k] = Math.max(newest[k], (folded_at[n] + 1))
    }
  }
}

function rule3_last() {
  for (let n = 0; n < P; n++) {
    let k = into[n]
    if ((k >= 0)) {
      if ((newest[k] === (folded_at[n] + 1))) {
        last[k] = Math.max(last[k], (n + 1))
      }
    }
  }
}

function rule3_there() {
  for (let n = 0; n < P; n++) {
    if ((there[n] === 2)) {
      there[n] = 1
    }
  }
}

function rule4() {
  for (let r = 0; r < P * W; r++) {
    if ((there[((r / W) | 0)] === 1)) {
      let v0 = ((r / W) | 0)
      let v1 = source[v0]
      let v2 = 0
      if ((v1 >= 0)) {
        if ((((on[v1] > 0) && (gate[(((v1 * W) + r) - (v0 * W))] > 0)) && (rnd(80, r) < bright[(((v1 * W) + r) - (v0 * W))]))) {
          v2 = 1
        }
      }
      let v3 = ((r / W) | 0)
      let v4 = source[v3]
      if (((v2 === 1) && (((rnd(81, body_head[Math.max(v4, 0)]) / 2097152) | 0) < stand[v4]))) {
        let v5 = ((r / W) | 0)
        let v6 = source[v5]
        if ((r >= 0)) {
          if (!(active[r] > 0)) {
            gave[r] += 1
            let v7 = ((v6 >= 0) ? (choose_polarity[((Math.max(v6, 0) * W) + (r - (((r / W) | 0) * W)))] * (1 - (2 * flip_polarity[((Math.max(v6, 0) * W) + (r - (((r / W) | 0) * W)))]))) : 0)
            put_polarity[r] += v7
            wrote_polarity[r] += 1
            let v8 = ((v6 >= 0) ? (choose_charge[((Math.max(v6, 0) * W) + (r - (((r / W) | 0) * W)))] * (1 - (2 * flip_charge[((Math.max(v6, 0) * W) + (r - (((r / W) | 0) * W)))]))) : 0)
            put_charge[r] += v8
            wrote_charge[r] += 1
          }
          let v9 = (r - (((r / W) | 0) * W))
          if ((v6 >= 0)) {
            momentum[((v6 * 3) + 0)] -= offset[((v9 * 3) + 0)]
            was_p[((v6 * 3) + 0)] -= offset[((v9 * 3) + 0)]
            momentum[((v6 * 3) + 1)] -= offset[((v9 * 3) + 1)]
            was_p[((v6 * 3) + 1)] -= offset[((v9 * 3) + 1)]
            momentum[((v6 * 3) + 2)] -= offset[((v9 * 3) + 2)]
            was_p[((v6 * 3) + 2)] -= offset[((v9 * 3) + 2)]
          }
        }
      }
    }
  }
}

function rule4_done() {
  for (let r = 0; r < P * W; r++) {
    if (((took[r] > 0) || (gave[r] > 0))) {
      active[r] = ((took[r] > 0) ? 0 : 1)
      took[r] = 0
      gave[r] = 0
    }
    if ((wrote_polarity[r] > 0)) {
      polarity[r] = Math.max((-1), Math.min(1, put_polarity[r]))
      put_polarity[r] = 0
      wrote_polarity[r] = 0
    }
    if ((wrote_charge[r] > 0)) {
      charge[r] = Math.max((-1), Math.min(1, put_charge[r]))
      put_charge[r] = 0
      wrote_charge[r] = 0
    }
    if ((wrote_bounced[r] > 0)) {
      bounced[r] = Math.max(0, Math.min(1, put_bounced[r]))
      put_bounced[r] = 0
      wrote_bounced[r] = 0
    }
    if ((active[r] === 0)) {
      polarity[r] = 0
    }
    if ((active[r] === 0)) {
      charge[r] = 0
    }
    if ((active[r] === 0)) {
      bounced[r] = 0
    }
  }
}

function rule5() {
  for (let s = 0; s < S; s++) {
    moved[s] = 0
    going[s] = 0
    blocked[s] = 0
    against[s] = 0
    swing[s] = 0
    let k = body_head[s]
    let seen = 0
    let fired = 0
    let grew = 0
    for (let i = 0; i < body_size[s]; i++) {
      if ((k >= 0)) {
        for (let d = 0; d < W; d++) {
          let o = across[((k * W) + d)]
          if ((o >= 0)) {
            let q = ((o / W) | 0)
            if ((source[q] !== s)) {
              seen = (seen + 1)
              if ((made_at[q] === (tick + 1))) {
                fired = (fired + 1)
              }
              grew = (grew + grew_n[q])
            }
          }
        }
        k = body_next[k]
      }
    }
    room_s[(s * 2)] = ((room_s[(s * 2)] - ((room_s[(s * 2)] / 256) | 0)) + (((fired * 4096) / Math.max(1, seen)) | 0))
    room_s[((s * 2) + 1)] = ((room_s[((s * 2) + 1)] - ((room_s[((s * 2) + 1)] / 256) | 0)) + (((grew * 4096) / Math.max(1, seen)) | 0))
    let a0 = (((((room_s[(s * 2)] / 256) | 0) * ((room_s[((s * 2) + 1)] / 256) | 0)) / (4096 * 3)) | 0)
    for (let i = 0; i < 3; i++) {
      let kick = (momentum[((s * 3) + i)] - was_p[((s * 3) + i)])
      hold_p[((s * 3) + i)] = ((hold_p[((s * 3) + i)] - ((hold_p[((s * 3) + i)] / 256) | 0)) + (Math.max((-64), Math.min(64, kick)) * 4096))
    }
    let hx = Math.max((-26000), Math.min(26000, ((hold_p[(s * 3)] / 256) | 0)))
    let hy = Math.max((-26000), Math.min(26000, ((hold_p[((s * 3) + 1)] / 256) | 0)))
    let hz = Math.max((-26000), Math.min(26000, ((hold_p[((s * 3) + 2)] / 256) | 0)))
    let g = root((((hx * hx) + (hy * hy)) + (hz * hz)))
    let nu = 0
    if (((g > 0) && (weighs[s] > 0))) {
      let t = (((a0 * 4096) / g) | 0)
      let wh = (((weighs[s] / 65536) | 0) * ((65536 / 65536) | 0))
      let wl = (weighs[s] - (((weighs[s] / 65536) | 0) * 65536))
      let t8 = ((t / 256) | 0)
      let r = 2000000000
      if ((((wh === 0) || (t < ((2000000000 / Math.max(1, wh)) | 0))) && ((wl === 0) || (t8 < ((2000000000 / Math.max(1, wl)) | 0))))) {
        r = Math.min(2000000000, (((t * wh) + (((t8 * wl) / ((65536 / 256) | 0)) | 0)) + ((((t - (t8 * 256)) * ((wl / 256) | 0)) / ((65536 / 256) | 0)) | 0)))
      }
      if ((r < 523000)) {
        nu = (root((4096 * (1024 + r))) - 2048)
      } else {
        nu = ((64 * root((1024 + r))) - 2048)
      }
    }
    for (let i = 0; i < 3; i++) {
      let h = Math.max((-26000), Math.min(26000, ((hold_p[((s * 3) + i)] / 256) | 0)))
      owed_p[((s * 3) + i)] = ((owed_p[((s * 3) + i)] + (((nu / 4096) | 0) * h)) + ((((nu - (((nu / 4096) | 0) * 4096)) * h) / 4096) | 0))
      let whole = 0
      if ((owed_p[((s * 3) + i)] >= 4096)) {
        whole = ((owed_p[((s * 3) + i)] / 4096) | 0)
      }
      if ((owed_p[((s * 3) + i)] <= (-4096))) {
        whole = (0 - (((0 - owed_p[((s * 3) + i)]) / 4096) | 0))
      }
      momentum[((s * 3) + i)] += whole
      owed_p[((s * 3) + i)] -= (whole * 4096)
      was_p[((s * 3) + i)] = momentum[((s * 3) + i)]
    }
    if ((moves[s] > 0)) {
      let px = (momentum[(s * 3)] * 65536)
      let py = (momentum[((s * 3) + 1)] * 65536)
      let pz = (momentum[((s * 3) + 2)] * 65536)
      let most = Math.max(Math.max(mass[s], Math.max(px, (0 - px))), Math.max(Math.max(py, (0 - py)), Math.max(pz, (0 - pz))))
      let fine = Math.max(1, ((20000 / Math.max(1, most)) | 0))
      let cut = Math.max(1, ((most / 20000) | 0))
      let m = (((mass[s] * fine) / cut) | 0)
      px = (((px * fine) / cut) | 0)
      py = (((py * fine) / cut) | 0)
      pz = (((pz * fine) / cut) | 0)
      let size = Math.max(1, root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))))
      stand[s] = (((m * 1024) / size) | 0)
      let ix = ((((px * 1024) * FINE) / size) | 0)
      let iy = ((((py * 1024) * FINE) / size) | 0)
      let iz = ((((pz * 1024) * FINE) / size) | 0)
      if ((FINE > 1)) {
        let pace = (1024 * FINE)
        let closest = 0
        for (let d = 0; d < WAYS; d++) {
          let toward = (((px * offset[(d * 3)]) + (py * offset[((d * 3) + 1)])) + (pz * offset[((d * 3) + 2)]))
          let o2 = (((offset[(d * 3)] * offset[(d * 3)]) + (offset[((d * 3) + 1)] * offset[((d * 3) + 1)])) + (offset[((d * 3) + 2)] * offset[((d * 3) + 2)]))
          if ((toward > 0)) {
            let c = (((toward * 512) / Math.max(1, root((o2 * 1024)))) | 0)
            let reach = Math.min((1024 * FINE), root((o2 * 1048576)))
            if ((c > closest)) {
              closest = c
              pace = reach
            } else {
              if ((c === closest)) {
                pace = Math.min(pace, reach)
              }
            }
          }
        }
        let il = root((((ix * ix) + (iy * iy)) + (iz * iz)))
        if ((il > pace)) {
          ix = (((ix * pace) / il) | 0)
          iy = (((iy * pace) / il) | 0)
          iz = (((iz * pace) / il) | 0)
        }
      }
      let ax = (advance[(s * 3)] + ix)
      let ay = (advance[((s * 3) + 1)] + iy)
      let az = (advance[((s * 3) + 2)] + iz)
      advance[(s * 3)] = ax
      advance[((s * 3) + 1)] = ay
      advance[((s * 3) + 2)] = az
      most = 0
      let ties = 0
      for (let d = 0; d < WAYS; d++) {
        let along = (((ax * offset[(d * 3)]) + (ay * offset[((d * 3) + 1)])) + (az * offset[((d * 3) + 2)]))
        let stepsq = (1024 * (((offset[(d * 3)] * offset[(d * 3)]) + (offset[((d * 3) + 1)] * offset[((d * 3) + 1)])) + (offset[((d * 3) + 2)] * offset[((d * 3) + 2)])))
        let fit = ((2 * along) - stepsq)
        if (((along >= stepsq) && (fit > 0))) {
          if ((fit > most)) {
            most = fit
            going[s] = (d + 1)
            ties = 1
          } else {
            if ((fit === most)) {
              ties = (ties + 1)
              if (((rnd(65521, ((body_head[s] * WAYS) + d)) % ties) === 0)) {
                going[s] = (d + 1)
              }
            }
          }
        }
      }
    }
  }
}

function rule5_room() {
  for (let n = 0; n < P; n++) {
    grew_n[n] = 0
  }
}

function rule5_claim() {
  for (let n = 0; n < P; n++) {
    let best = 0
    let top = (-1)
    for (let e = 0; e < W; e++) {
      let q = across[((n * W) + e)]
      if ((q >= 0)) {
        let o = ((q / W) | 0)
        let s = source[o]
        if ((s >= 0)) {
          if ((going[s] > 0)) {
            let a = across[(((o * W) + going[s]) - 1)]
            if ((a >= 0)) {
              if ((((a / W) | 0) === n)) {
                let c = rnd(65519, ((n * W) + e))
                if ((c > top)) {
                  top = c
                  best = (s + 1)
                } else {
                  if ((c === top)) {
                    best = Math.max(best, (s + 1))
                  }
                }
              }
            }
          }
        }
      }
    }
    landing[n] = best
  }
}

function rule5_ahead() {
  for (let n = 0; n < P; n++) {
    let s = source[n]
    if ((s >= 0)) {
      if ((going[s] > 0)) {
        let q = across[(((n * W) + going[s]) - 1)]
        let free = 0
        if ((q >= 0)) {
          let m = ((q / W) | 0)
          if ((((source[m] < 0) || (source[m] === s)) && (landing[m] === (s + 1)))) {
            free = 1
          }
          if (((source[m] >= 0) && (source[m] !== s))) {
            against[s] = Math.max(against[s], (source[m] + 1))
          }
          let nx = body_next[n]
          let nn = (-1)
          if ((nx >= 0)) {
            let q2 = across[(((nx * W) + going[s]) - 1)]
            if ((q2 >= 0)) {
              nn = ((q2 / W) | 0)
            }
          }
          if ((free === 1)) {
            body_next_new[m] = nn
          }
        }
        if ((free === 0)) {
          blocked[s] = 1
        }
      }
    }
  }
}

function rule5_side() {
  for (let s = 0; s < S; s++) {
    if ((((blocked[s] === 1) && (against[s] > 0)) && (going[s] > 0))) {
      let d = (going[s] - 1)
      let best = 0
      let pick = 0
      let ties = 0
      for (let e = 0; e < WAYS; e++) {
        let sx = (offset[(e * 3)] - offset[(d * 3)])
        let sy = (offset[((e * 3) + 1)] - offset[((d * 3) + 1)])
        let sz = (offset[((e * 3) + 2)] - offset[((d * 3) + 2)])
        if ((((sx !== 0) || (sy !== 0)) || (sz !== 0))) {
          let near = 0
          for (let f = 0; f < WAYS; f++) {
            if ((((offset[(f * 3)] === sx) && (offset[((f * 3) + 1)] === sy)) && (offset[((f * 3) + 2)] === sz))) {
              near = 1
            }
          }
          let ss = (((sx * sx) + (sy * sy)) + (sz * sz))
          let es = (((offset[(e * 3)] * sx) + (offset[((e * 3) + 1)] * sy)) + (offset[((e * 3) + 2)] * sz))
          let tx = ((offset[(e * 3)] * ss) - (es * sx))
          let ty = ((offset[((e * 3) + 1)] * ss) - (es * sy))
          let tz = ((offset[((e * 3) + 2)] * ss) - (es * sz))
          let open = 1
          let k = body_head[s]
          for (let i = 0; i < body_size[s]; i++) {
            if ((k >= 0)) {
              let a = across[((k * W) + e)]
              if ((a < 0)) {
                open = 0
              } else {
                if (((source[((a / W) | 0)] >= 0) && (source[((a / W) | 0)] !== s))) {
                  open = 0
                }
              }
              k = body_next[k]
            }
          }
          if ((((near === 1) && (open === 1)) && (((tx !== 0) || (ty !== 0)) || (tz !== 0)))) {
            let fit = (((advance[(s * 3)] * offset[(e * 3)]) + (advance[((s * 3) + 1)] * offset[((e * 3) + 1)])) + (advance[((s * 3) + 2)] * offset[((e * 3) + 2)]))
            if (((pick === 0) || (fit > best))) {
              best = fit
              pick = (e + 1)
              ties = 1
            } else {
              if ((fit === best)) {
                ties = (ties + 1)
                if (((rnd(65513, ((body_head[s] * WAYS) + e)) % ties) === 0)) {
                  pick = (e + 1)
                }
              }
            }
          }
        }
      }
      if ((pick > 0)) {
        swing[s] = (d + 1)
        going[s] = pick
        blocked[s] = 0
      }
    }
  }
}

function rule5_claim2() {
  for (let n = 0; n < P; n++) {
    let best = 0
    let top = (-1)
    if ((landing[n] === 0)) {
      for (let e = 0; e < W; e++) {
        let q = across[((n * W) + e)]
        if ((q >= 0)) {
          let o = ((q / W) | 0)
          let s = source[o]
          if ((s >= 0)) {
            if ((swing[s] > 0)) {
              let a = across[(((o * W) + going[s]) - 1)]
              if ((a >= 0)) {
                if (((((a / W) | 0) === n) && ((source[n] < 0) || (source[n] === s)))) {
                  let c = rnd(65517, ((n * W) + e))
                  if ((c > top)) {
                    top = c
                    best = (s + 1)
                  } else {
                    if ((c === top)) {
                      best = Math.max(best, (s + 1))
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    landing2[n] = best
  }
}

function rule5_ahead2() {
  for (let n = 0; n < P; n++) {
    let s = source[n]
    if ((s >= 0)) {
      if ((swing[s] > 0)) {
        let q = across[(((n * W) + going[s]) - 1)]
        let free = 0
        if ((q >= 0)) {
          let m = ((q / W) | 0)
          if ((((source[m] < 0) || (source[m] === s)) && (landing2[m] === (s + 1)))) {
            free = 1
          }
          let nx = body_next[n]
          let nn = (-1)
          if ((nx >= 0)) {
            let q2 = across[(((nx * W) + going[s]) - 1)]
            if ((q2 >= 0)) {
              nn = ((q2 / W) | 0)
            }
          }
          if ((free === 1)) {
            body_next_new[m] = nn
          }
        }
        if ((free === 0)) {
          blocked[s] = 1
        }
      }
    }
  }
}

function rule5_step() {
  for (let n = 0; n < P; n++) {
    let s = source[n]
    if ((s >= 0)) {
      if (((going[s] > 0) && (blocked[s] === 0))) {
        source[n] = (-1)
      }
    }
  }
}

function rule5_land() {
  for (let n = 0; n < P; n++) {
    let s = (landing[n] - 1)
    if ((s >= 0)) {
      if (((blocked[s] === 0) && (swing[s] === 0))) {
        source[n] = s
        there[n] = 1
        body_next[n] = body_next_new[n]
        if ((into[n] >= 0)) {
          returning[n] = 1
        }
      }
      landing[n] = 0
    }
    let s2 = (landing2[n] - 1)
    if ((s2 >= 0)) {
      if (((blocked[s2] === 0) && (swing[s2] > 0))) {
        source[n] = s2
        there[n] = 1
        body_next[n] = body_next_new[n]
        if ((into[n] >= 0)) {
          returning[n] = 1
        }
      }
      landing2[n] = 0
    }
  }
}

function rule5_lose() {
  for (let n = 0; n < P; n++) {
    if ((returning[n] === 1)) {
      let k = into[n]
      let on = ((k >= 0) ? 1 : 0)
      for (let i = 0; i < 64; i++) {
        if ((on === 1)) {
          lose[k] += density[n]
          if (((returning[k] === 1) || (into[k] < 0))) {
            on = 0
          } else {
            k = into[k]
          }
        }
      }
    }
  }
}

function rule5_return() {
  for (let n = 0; n < P; n++) {
    density[n] -= lose[n]
    lose[n] = 0
    if ((returning[n] === 1)) {
      into[n] = (-1)
      returning[n] = 0
    }
  }
}

function rule5_held() {
  for (let n = 0; n < P; n++) {
    last[n] = 0
    newest[n] = 0
  }
}

function rule5_newest() {
  for (let n = 0; n < P; n++) {
    let k = into[n]
    if ((k >= 0)) {
      newest[k] = Math.max(newest[k], (folded_at[n] + 1))
    }
  }
}

function rule5_last() {
  for (let n = 0; n < P; n++) {
    let k = into[n]
    if ((k >= 0)) {
      if ((newest[k] === (folded_at[n] + 1))) {
        last[k] = Math.max(last[k], (n + 1))
      }
    }
  }
}

function rule5_moved() {
  for (let s = 0; s < S; s++) {
    if ((blocked[s] === 1)) {
      stand[s] = 1024
      let reach = 1
      for (let d = 0; d < WAYS; d++) {
        for (let i = 0; i < 3; i++) {
          reach = Math.max(reach, Math.max(offset[((d * 3) + i)], (0 - offset[((d * 3) + i)])))
        }
      }
      for (let i = 0; i < 3; i++) {
        advance[((s * 3) + i)] = Math.max((0 - (1024 * reach)), Math.min((1024 * reach), advance[((s * 3) + i)]))
      }
    }
    if (((going[s] > 0) && (blocked[s] === 0))) {
      moved[s] = going[s]
      let h = across[(((body_head[s] * W) + going[s]) - 1)]
      if ((h >= 0)) {
        body_head[s] = ((h / W) | 0)
      }
      for (let i = 0; i < 3; i++) {
        advance[((s * 3) + i)] -= (1024 * offset[(((going[s] - 1) * 3) + i)])
      }
      if ((swing[s] > 0)) {
        let d = (swing[s] - 1)
        let e = (going[s] - 1)
        let b = (against[s] - 1)
        let sx = (offset[(e * 3)] - offset[(d * 3)])
        let sy = (offset[((e * 3) + 1)] - offset[((d * 3) + 1)])
        let sz = (offset[((e * 3) + 2)] - offset[((d * 3) + 2)])
        let ss = (((sx * sx) + (sy * sy)) + (sz * sz))
        let es = (((offset[(e * 3)] * sx) + (offset[((e * 3) + 1)] * sy)) + (offset[((e * 3) + 2)] * sz))
        let tx = ((offset[(e * 3)] * ss) - (es * sx))
        let ty = ((offset[((e * 3) + 1)] * ss) - (es * sy))
        let tz = ((offset[((e * 3) + 2)] * ss) - (es * sz))
        let tt = (((tx * tx) + (ty * ty)) + (tz * tz))
        let sl = Math.max(1, root((ss * 1048576)))
        let tl = Math.max(1, root((tt * 1048576)))
        let fb = 1024
        if ((moves[b] > 0)) {
          let tot = (mass[s] + mass[b])
          let k = (1 + ((tot / 2000000) | 0))
          fb = ((tot > 0) ? (((((mass[b] / k) | 0) * 1024) / Math.max(1, ((tot / k) | 0))) | 0) : 512)
        }
        let rx = ((((momentum[(s * 3)] * fb) / 1024) | 0) - (((momentum[(b * 3)] * (1024 - fb)) / 1024) | 0))
        let ry = ((((momentum[((s * 3) + 1)] * fb) / 1024) | 0) - (((momentum[((b * 3) + 1)] * (1024 - fb)) / 1024) | 0))
        let rz = ((((momentum[((s * 3) + 2)] * fb) / 1024) | 0) - (((momentum[((b * 3) + 2)] * (1024 - fb)) / 1024) | 0))
        let ra = ((((((rx * sx) + (ry * sy)) + (rz * sz)) * 1024) / sl) | 0)
        let rc = ((((((rx * tx) + (ry * ty)) + (rz * tz)) * 1024) / tl) | 0)
        let rr = (2 * root(((((ra * ra) / 4) | 0) + (((rc * rc) / 4) | 0))))
        let sg = ((rc < 0) ? (-1) : 1)
        let dx = ((((((0 - ra) * sx) * 1024) / sl) | 0) + ((((((sg * rr) - rc) * tx) * 1024) / tl) | 0))
        let dy = ((((((0 - ra) * sy) * 1024) / sl) | 0) + ((((((sg * rr) - rc) * ty) * 1024) / tl) | 0))
        let dz = ((((((0 - ra) * sz) * 1024) / sl) | 0) + ((((((sg * rr) - rc) * tz) * 1024) / tl) | 0))
        turn_p[(s * 3)] += dx
        turn_p[((s * 3) + 1)] += dy
        turn_p[((s * 3) + 2)] += dz
        if ((moves[b] > 0)) {
          turn_p[(b * 3)] -= dx
          turn_p[((b * 3) + 1)] -= dy
          turn_p[((b * 3) + 2)] -= dz
        }
        let av = (((advance[(s * 3)] * sx) + (advance[((s * 3) + 1)] * sy)) + (advance[((s * 3) + 2)] * sz))
        advance[(s * 3)] -= (((av * sx) / ss) | 0)
        advance[((s * 3) + 1)] -= (((av * sy) / ss) | 0)
        advance[((s * 3) + 2)] -= (((av * sz) / ss) | 0)
      }
    }
  }
}

function rule5_turned() {
  for (let s = 0; s < S; s++) {
    for (let i = 0; i < 3; i++) {
      momentum[((s * 3) + i)] += turn_p[((s * 3) + i)]
      was_p[((s * 3) + i)] += turn_p[((s * 3) + i)]
      turn_p[((s * 3) + i)] = 0
    }
  }
}

for (; tick < ticks; tick++) {
  begin()
  rule0()
  rule0_there()
  rule0_done()
  rule0_coin()
  rule0_pick()
  rule0_take()
  rule0_fold()
  rule0_clear()
  rule0_offered()
  rule0_held()
  rule0_newest()
  rule0_last()
  rule1()
  rule1_there()
  rule1_land()
  rule1_xland()
  rule1_xback()
  rule1_xdrop()
  rule1_xclear()
  rule2()
  rule3()
  rule3_done()
  rule3_hand()
  rule3_handdone()
  rule3_lose()
  rule3_return()
  rule3_held()
  rule3_newest()
  rule3_last()
  rule3_there()
  rule4()
  rule4_done()
  rule5()
  rule5_room()
  rule5_claim()
  rule5_ahead()
  rule5_side()
  rule5_claim2()
  rule5_ahead2()
  rule5_step()
  rule5_land()
  rule5_lose()
  rule5_return()
  rule5_held()
  rule5_newest()
  rule5_last()
  rule5_moved()
  rule5_turned()
}
let hash = 0
for (const list of [active, folds, into, source]) for (const v of list) hash = mixed(hash, v)
const sum = (xs: Int32Array) => xs.reduce((a, x) => a + x, 0)
console.log(JSON.stringify({ ticks, hash, active: sum(active), folds: sum(folds), met: sum(met), made: sum(made) }))

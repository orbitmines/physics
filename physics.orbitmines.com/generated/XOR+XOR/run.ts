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
const P = 108, W = 12, S = 1, WAYS = 12, seed = 1, ticks = 20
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
const folds = new Int32Array(1296)
const came = new Int32Array(1296)
const struck = new Int32Array(1296)
const arriving = new Int32Array(1296)
const took = new Int32Array(1296)
const gave = new Int32Array(1296)
const offer = new Int32Array(1296)
const arriving_polarity = new Int32Array(1296)
const put_polarity = new Int32Array(1296)
const wrote_polarity = new Int32Array(1296)
const arriving_charge = new Int32Array(1296)
const put_charge = new Int32Array(1296)
const wrote_charge = new Int32Array(1296)
const arriving_bounced = new Int32Array(1296)
const put_bounced = new Int32Array(1296)
const wrote_bounced = new Int32Array(1296)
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
const body_next = unpacked('-1 12 0 31 47 1 0 2 48 1 50 1 0 1 62 1 0 5 -47 1 0 2 -48 1 -50 1 0 1 1 1 65 1 0 1 68 1 0 2 69 1 80 1 0 4 -63 1 -65 1 0 1 -68 1 0 2 14 1 -80 1 0 1 84 1 86 1 0 7 -83 1 0 2 -84 1 -86 1 0 12', 108)
const body_next_new = new Int32Array(108)
const momentum = new Int32Array(3)
const hold_p = new Int32Array(3)
const was_p = new Int32Array(3)
const owed_p = new Int32Array(3)
const room_s = new Int32Array(2)
const advance = new Int32Array(3)
const moved = new Int32Array(1)
const going = new Int32Array(1)
const blocked = new Int32Array(1)
const on = new Int32Array(1)
const body_head = unpacked('43 1', 1)
const body_size = unpacked('13 1', 1)
const gate = unpacked('1 12', 12)
const across = unpacked('191 1 1090 1 225 1 44 1 1267 1 402 1 1121 1 256 1 195 1 1094 1 229 1 48 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 -1248 1 48 1 264 1 -1068 1 228 1 -1068 1 228 2 -1284 1 12 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 2 264 1 228 5 12 2 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 1 -1248 1 264 1 228 1 -1068 1 228 1 -1068 1 228 1 12 1 -1284 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4', 1296)
const opposite = unpacked('11 1 10 1 9 1 8 1 7 1 6 1 5 1 4 1 3 1 2 1 1 1 0 1 12 1284', 1296)
const unit = unpacked('-181 2 0 1 -181 1 0 1 -181 2 0 1 181 1 -181 1 181 1 0 1 181 1 0 1 -181 1 181 1 -181 1 362 1 181 2 -362 1 181 1 0 1 181 2 0 1 181 3 -362 1 181 1 -181 1 362 1 181 1 0 1 -181 1', 36)
const offset = unpacked('-1 2 0 1 -1 1 0 1 -1 2 0 1 1 1 -1 1 1 1 0 1 1 1 0 1 -1 1 1 1 -1 1 2 1 1 2 -2 1 1 1 0 1 1 2 0 1 1 3 -2 1 1 1 -1 1 2 1 1 1 0 1 -1 1', 36)
const bright = unpacked('1073741824 12', 12)
const mass = unpacked('42 1', 1)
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
    moved[s] = 0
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
            took[a] += 1
            took[b] += 1
            let v3 = ((a / W) | 0)
            let v4 = ((b / W) | 0)
            folds[a] += 1
            struck[a] = (tick + 1)
            met[v3] += 1
            met[v4] += 1
            if (((into[v3] < 0) && (into[v4] < 0))) {
              offer[a] = (1 + rnd(30, r))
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
            for (let e2 = 0; e2 < W; e2++) {
              let ex = unit[(e2 * 3)]
              let ey = unit[((e2 * 3) + 1)]
              let ez = unit[((e2 * 3) + 2)]
              let over = (((ex * cx) + (ey * cy)) + (ez * cz))
              let along = (((ex * ux) + (ey * uy)) + (ez * uz))
              if (((((e2 !== v6) && (over > 0)) && (across[((v5 * W) + e2)] >= 0)) && ((along > v11) || ((along === v11) && (over > v12))))) {
                v11 = along
                v12 = over
                v4 = ((v5 * W) + e2)
              }
            }
          }
        }
        let v15 = across[v4]
        let v16 = ((v15 >= 0) ? opposite[Math.max(v15, 0)] : (-1))
        let v17 = ((v0 === 1) ? v3 : v16)
        if ((v17 >= 0)) {
          arriving[v17] += active[r]
          came[v17] = (r + 1)
          arriving_polarity[v17] += polarity[r]
          arriving_charge[v17] += charge[r]
          let v18 = ((v17 / W) | 0)
          if ((there[v18] !== 1)) {
            there[v18] = 2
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

function rule2() {
  for (let r = 0; r < P * W; r++) {
    if ((there[((r / W) | 0)] === 1)) {
      if ((1 === 1)) {
        active[r] = Math.min(arriving[r], 1)
        polarity[r] = ((active[r] > 0) ? Math.max((-1), Math.min(1, arriving_polarity[r])) : 0)
        arriving_polarity[r] = 0
        if ((polarity[r] === 0)) {
          active[r] = 0
        }
        charge[r] = ((active[r] > 0) ? Math.max((-1), Math.min(1, arriving_charge[r])) : 0)
        arriving_charge[r] = 0
        bounced[r] = 0
        arriving[r] = 0
      }
    }
  }
}

function rule3() {
  for (let n = 0; n < P; n++) {
    if ((there[n] === 1)) {
      let v0 = 0
      for (let v1 = 0; v1 < W; v1++) {
        let v2 = ((n * W) + v1)
        v0 = (v0 + active[v2])
      }
      if (((source[n] < 0) && (v0 === 0))) {
        let v3 = (-1)
        let v4 = (1 + 1)
        let v5 = (rnd(64, n) % Math.max(1, v4))
        let v6 = v3
        if ((v5 < 1)) {
          v6 = 1
        }
        let v7 = v6
        for (let v8 = 0; v8 < W; v8++) {
          let v9 = ((n * W) + v8)
          folds[v9] = 0
        }
        let v10 = ((into[n] < 0) ? (last[n] - 1) : n)
        if ((v10 >= 0)) {
          returning[v10] = 1
        } else {
          let v11 = (-1)
          for (let v12 = 0; v12 < W; v12++) {
            let v13 = ((n * W) + v12)
            let v14 = across[v13]
            if (((v11 < 0) && (v14 >= 0))) {
              let v15 = ((v14 / W) | 0)
              if ((there[v15] !== 1)) {
                v11 = v15
              }
            }
          }
          if ((v11 >= 0)) {
            there[v11] = 2
          } else {
            density[n] += 1
          }
        }
        made[n] += 1
        made_at[n] = (tick + 1)
        for (let v16 = 0; v16 < W; v16++) {
          let v17 = ((n * W) + v16)
          gave[v17] += 1
        }
        for (let v18 = 0; v18 < W; v18++) {
          let v19 = ((n * W) + v18)
          put_polarity[v19] += v7
          wrote_polarity[v19] += 1
        }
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

function rule3_done() {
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

function rule4() {
  for (let r = 0; r < P * W; r++) {
    if ((there[((r / W) | 0)] === 1)) {
      let v0 = ((r / W) | 0)
      let v1 = source[v0]
      let v2 = 0
      if ((v1 >= 0)) {
        if (((((on[v1] > 0) && (moved[v1] === 0)) && (gate[(((v1 * W) + r) - (v0 * W))] > 0)) && (rnd(80, r) < bright[(((v1 * W) + r) - (v0 * W))]))) {
          v2 = 1
        }
      }
      if ((v2 === 1)) {
        let v3 = across[r]
        let v4 = ((v3 >= 0) ? opposite[Math.max(v3, 0)] : (-1))
        if ((v4 >= 0)) {
          gave[v4] += 1
        }
        let v5 = across[r]
        let v6 = ((v5 >= 0) ? opposite[Math.max(v5, 0)] : (-1))
        let v7 = ((r / W) | 0)
        let v8 = source[v7]
        let v9 = ((v8 >= 0) ? choose_polarity[((Math.max(v8, 0) * W) + (r - (((r / W) | 0) * W)))] : 0)
        if ((v6 >= 0)) {
          put_polarity[v6] += v9
          wrote_polarity[v6] += 1
        }
        let v10 = across[r]
        let v11 = ((v10 >= 0) ? opposite[Math.max(v10, 0)] : (-1))
        let v12 = ((r / W) | 0)
        let v13 = source[v12]
        let v14 = ((v13 >= 0) ? choose_charge[((Math.max(v13, 0) * W) + (r - (((r / W) | 0) * W)))] : 0)
        if ((v11 >= 0)) {
          put_charge[v11] += v14
          wrote_charge[v11] += 1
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
    going[s] = 0
    blocked[s] = 0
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
    if ((g > 0)) {
      let r = Math.min(500000, ((((a0 * 4096) / g) | 0) * Math.max(1, mass[s])))
      nu = (root((4096 * (1024 + r))) - 2048)
    }
    for (let i = 0; i < 3; i++) {
      let h = Math.max((-26000), Math.min(26000, ((hold_p[((s * 3) + i)] / 256) | 0)))
      owed_p[((s * 3) + i)] += (((nu * h) / 4096) | 0)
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
      let px = momentum[(s * 3)]
      let py = momentum[((s * 3) + 1)]
      let pz = momentum[((s * 3) + 2)]
      let most = Math.max(Math.max(mass[s], Math.max(px, (0 - px))), Math.max(Math.max(py, (0 - py)), Math.max(pz, (0 - pz))))
      let fine = Math.max(1, ((20000 / Math.max(1, most)) | 0))
      let m = (mass[s] * fine)
      px = (px * fine)
      py = (py * fine)
      pz = (pz * fine)
      let size = Math.max(1, root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))))
      advance[(s * 3)] += (((px * 1024) / size) | 0)
      advance[((s * 3) + 1)] += (((py * 1024) / size) | 0)
      advance[((s * 3) + 2)] += (((pz * 1024) / size) | 0)
      most = 0
      for (let d = 0; d < WAYS; d++) {
        let along = (((advance[(s * 3)] * offset[(d * 3)]) + (advance[((s * 3) + 1)] * offset[((d * 3) + 1)])) + (advance[((s * 3) + 2)] * offset[((d * 3) + 2)]))
        if (((along > most) && (along >= (1024 * (((offset[(d * 3)] * offset[(d * 3)]) + (offset[((d * 3) + 1)] * offset[((d * 3) + 1)])) + (offset[((d * 3) + 2)] * offset[((d * 3) + 2)])))))) {
          most = along
          going[s] = (d + 1)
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
                best = Math.max(best, (s + 1))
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
      if ((blocked[s] === 0)) {
        source[n] = s
        there[n] = 1
        body_next[n] = body_next_new[n]
        if ((into[n] >= 0)) {
          returning[n] = 1
        }
      }
      landing[n] = 0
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
    if (((going[s] > 0) && (blocked[s] === 0))) {
      moved[s] = going[s]
      let h = across[(((body_head[s] * W) + going[s]) - 1)]
      if ((h >= 0)) {
        body_head[s] = ((h / W) | 0)
      }
      for (let i = 0; i < 3; i++) {
        advance[((s * 3) + i)] -= (1024 * offset[(((going[s] - 1) * 3) + i)])
      }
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
  rule2()
  rule3()
  rule3_there()
  rule3_done()
  rule3_lose()
  rule3_return()
  rule3_held()
  rule3_newest()
  rule3_last()
  rule4()
  rule4_done()
  rule5()
  rule5_room()
  rule5_claim()
  rule5_ahead()
  rule5_step()
  rule5_land()
  rule5_lose()
  rule5_return()
  rule5_held()
  rule5_newest()
  rule5_last()
  rule5_moved()
}
let hash = 0
for (const list of [active, folds, into, source]) for (const v of list) hash = mixed(hash, v)
const sum = (xs: Int32Array) => xs.reduce((a, x) => a + x, 0)
console.log(JSON.stringify({ ticks, hash, active: sum(active), folds: sum(folds), met: sum(met), made: sum(made) }))

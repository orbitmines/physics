# XOR+XOR, 20 ticks
# Boundary += {
#   polarity: -1 | 1
#   charge: -1 | 0 | 1
#   bounced: boolean
# }
#
# G_XOR_XOR: Theory = class {
#   name = "G^XOR+XOR"
#   carried = ["polarity", "charge"]
#
#   rule /M.1 "Annihilation and turning" | σ (x: 1 Edge{active}) => {
#     a := x.initial.ray
#     b := x.terminal.ray
#     if a.polarity == b.polarity {
#       a.bounced = 1
#       b.bounced = 1
#       a.leaving.grow
#     } else {
#       if a.charge + b.charge == 0 {
#         a.deactivate
#         b.deactivate
#         a.behind.leaving.grow if !(a.behind.active)
#         b.behind.leaving.grow if !(b.behind.active)
#         a.vertex.fold(b.vertex)
#       } else {
#         a.bounced = 1
#         b.bounced = 1
#         a.leaving.grow
#       }
#     }
#   }
#
#   rule /c "Movement, steered" | σ (x: Ray{active}) => x.hand(x.bounced == 1 ? x.behind.steps : x.steered.steps)
#
#   rule /t "Refraction" | ν (x: Vertex) => x.trade
#
#   rule /M.2 "Creation" | ν (x: Vertex) => {
#     if x.lights_around {
#       x.unfold
#       closed := x.rays ~ (r => r.joined & !r.active & r.ahead != None)
#       lattice := x.rays ~ (r => !r.joined & !r.active & r.ahead != None)
#       k := closed.length.min(lattice.length)
#       plus := closed.drawn(k)
#       minus := lattice.drawn(k)
#       plus.each.activate
#       plus.each.polarity = 1
#       minus.each.activate
#       minus.each.polarity = -1
#     }
#   }
#
#   rule /S.1 "Emission" (x: 1 Boundary{emits & vertex.source.spare}) => {
#     s := x.vertex.source
#     out := x.ray
#     if out != None {
#       unless out.active {
#         out.activate
#         out.polarity = s.choose("polarity")(x.ray.exit)
#         out.charge = s.choose("charge")(x.ray.exit)
#       }
#       s.momentum = s.momentum - x.ray.along
#     }
#   }
#
#   rule /S.v "Transport" (x: Source{moves}) => x.move
# }
#
import json
P, W, S, WAYS, FINE, seed, ticks = 108, 12, 1, 12, 1, 1, 20
tick = 0


def unpacked(text):
    """Each number is what it differs from the one W before it, and how often that repeats."""
    out, xs = [], [int(x) for x in text.split()]
    for d, c in zip(xs[::2], xs[1::2]):
        for _ in range(c):
            out.append(d + (out[-W] if len(out) >= W else 0))
    return out


active = unpacked("1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 1 2 0 1 -1 1 0 8 -1 3 0 4 1 1 0 3 1 1 0 1 1 1 0 5 -1 1 0 3 -1 1 0 4 1 1 0 2 1 3 -1 1 0 2 -1 1 0 1 1 1 -1 1 0 2 -1 1 0 2 1 1 0 6 1 1 0 3 -1 2 1 1 0 2 1 1 -1 1 0 1 -1 1 0 5 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 2 1 1 0 3 -1 1 0 2 1 1 0 2 -1 1 0 3 -1 2 0 3 -1 1 0 3 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 5 1 1 -1 1 0 1 1 1 -1 1 0 1 -1 1 0 1 1 1 0 3 -1 1 0 1 -1 2 0 3 1 1 -1 1 1 1 0 1 1 1 0 3 1 4 -1 1 0 1 -1 1 0 1 -1 1 0 2 1 1 -1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 5 1 1 0 7 1 2 0 2 -1 1 0 4 1 1 0 1 1 1 -1 2 1 1 0 6 -1 1 0 1 -1 1 0 2 -1 2 0 2 1 1 0 11 -1 1 0 7 1 1 0 4 1 1 0 1 1 1 0 4 -1 1 0 2 1 2 0 1 1 1 0 8 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 1 1 -1 1 0 3 -1 1 0 4 1 1 0 1 -1 1 1 2 0 5 1 1 0 1 -1 2 0 1 -1 2 0 1 1 1 0 9 1 1 0 1 -1 1 1 2 0 1 -1 1 0 5 -1 1 0 2 -1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 1 1 1 0 1 -1 2 0 3 1 2 0 2 1 1 0 1 -1 1 0 2 1 1 0 2 -1 1 0 2 1 1 -1 2 0 3 -1 1 0 2 1 1 0 1 1 1 0 4 1 1 0 5 -1 3 0 3 -1 1 0 4 -1 1 1 2 0 4 1 2 0 1 1 2 0 1 -1 2 1 4 -1 2 0 1 -1 2 1 1 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 1 1 0 2 -1 1 0 4 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 0 3 1 3 0 2 -1 2 1 1 0 4 -1 3 0 1 1 1 0 1 1 1 -1 1 0 2 1 1 0 3 1 1 0 1 -1 1 0 4 1 1 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 1 1 0 5 1 2 0 1 -1 1 0 2 -1 1 0 5 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1")
polarity = unpacked("1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 -1 2 -2 1 -1 1 0 6 -2 1 0 1 1 3 0 4 -1 1 0 3 -1 1 0 1 -1 1 0 5 1 1 0 3 1 1 0 4 -1 1 0 2 -1 3 1 1 0 2 1 1 0 1 -1 1 1 1 0 2 1 1 0 2 -1 1 0 6 -1 1 0 3 1 3 0 2 1 2 0 1 1 1 0 2 2 1 0 2 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 1 -2 1 -1 1 0 1 -2 2 -1 1 0 2 -1 1 0 2 -1 1 0 3 1 2 0 3 1 1 0 3 1 2 0 3 -1 2 0 1 -1 1 0 1 -1 1 0 5 -1 1 1 1 0 1 -1 1 1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 1 1 2 0 3 -1 1 1 1 -1 1 0 1 -1 1 0 3 -1 4 1 1 0 1 1 1 0 1 1 1 0 2 1 2 2 1 1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 4 -2 1 -1 1 0 7 -1 2 0 2 1 1 0 4 -1 1 0 1 -1 1 1 2 -1 1 0 6 1 1 0 1 1 1 0 2 1 2 0 2 -1 1 0 11 1 1 0 7 -1 1 0 4 -1 1 0 1 -1 1 0 4 1 1 0 2 1 2 2 1 1 1 2 1 0 7 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 -1 2 0 3 -1 1 0 4 -1 1 -2 1 1 1 -1 2 0 5 -1 1 0 1 1 2 0 1 1 2 0 1 -1 1 0 9 -1 1 0 1 1 1 -1 2 0 1 1 1 0 5 1 1 0 2 1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 2 -2 1 -1 2 0 3 -1 2 0 2 -1 1 0 1 1 1 0 2 -1 1 0 2 1 1 0 2 -1 1 1 2 0 3 1 1 0 2 -1 1 0 1 -1 1 0 4 -1 1 0 5 1 3 0 3 1 1 0 4 1 1 -1 2 0 4 -1 2 0 1 -1 2 0 1 1 8 0 1 1 3 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 -1 1 -2 1 0 1 -1 1 -2 1 0 3 -1 1 0 3 1 1 0 1 -1 1 0 1 1 1 0 3 -1 3 0 2 1 2 -1 1 0 4 1 3 0 1 -1 1 0 1 -1 1 1 1 0 2 -1 1 0 3 -1 1 0 1 1 1 0 4 -1 1 1 1 0 3 1 1 0 1 -1 1 0 1 1 1 -1 1 0 5 1 2 0 1 1 1 0 2 1 1 0 1 2 1 0 3 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1")
charge = unpacked("1 1 0 1 1 2 0 6 1 2 0 1 1 1 0 1 -1 1 1 2 0 3 1 1 0 1 -1 4 1 1 0 1 -1 1 0 3 -1 2 1 1 0 1 1 2 0 1 -1 1 0 8 -1 3 0 4 1 1 0 3 1 1 0 1 1 1 0 5 -1 1 0 3 -1 1 0 4 1 1 0 2 1 3 -1 1 0 2 -1 1 0 1 1 1 -1 1 0 2 -1 1 0 2 1 1 0 6 1 1 0 3 -1 2 1 1 0 2 1 1 -1 1 0 1 -1 1 0 5 -1 1 0 1 1 1 -1 1 0 1 1 2 0 1 1 1 -1 1 0 4 -1 1 0 2 -1 2 1 1 -1 1 0 7 1 1 0 2 -1 1 0 6 1 1 0 3 1 1 0 5 1 1 0 1 -1 1 1 1 0 2 -1 1 0 5 -1 1 0 1 1 1 0 1 -1 1 0 3 1 1 0 4 1 1 -1 1 0 2 1 2 0 1 -1 1 0 2 1 1 0 1 -1 1 0 1 -1 1 1 1 0 1 -1 1 0 3 1 1 0 3 1 2 -1 2 0 3 1 1 -1 2 0 1 1 1 -1 2 0 3 1 1 0 2 1 3 -1 1 0 1 1 3 0 1 -1 1 0 1 -1 2 0 2 1 1 0 3 -1 1 0 2 1 1 0 2 -1 1 0 3 -1 2 0 3 -1 1 0 3 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 5 1 1 -1 1 0 1 1 1 -1 1 0 1 -1 1 0 1 1 1 0 3 -1 1 0 1 -1 2 0 3 1 1 -1 1 1 1 0 1 1 1 0 3 1 4 -1 1 0 1 -1 1 0 1 -1 1 0 2 1 1 -1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 1 1 1 0 2 -1 1 1 1 -1 1 0 3 -1 1 1 2 0 1 1 1 0 3 1 1 0 2 1 1 0 1 -1 4 0 2 -1 2 1 2 -1 1 0 5 1 2 0 1 1 1 -1 1 0 1 1 3 0 4 -1 1 0 1 -1 1 0 1 -1 1 0 1 -1 2 0 4 1 1 0 1 1 2 0 1 -1 1 1 1 0 3 1 1 -1 2 1 1 0 7 1 1 -1 1 1 2 -1 2 0 3 -1 1 0 2 -1 1 0 1 -1 2 1 1 0 1 -1 1 0 2 1 2 0 1 1 1 0 3 -1 1 1 1 0 3 -1 2 0 1 -1 1 0 5 1 1 0 7 1 2 0 2 -1 1 0 4 1 1 0 1 1 1 -1 2 1 1 0 6 -1 1 0 1 -1 1 0 2 -1 2 0 2 1 1 0 11 -1 1 0 7 1 1 0 4 1 1 0 1 1 1 0 4 -1 1 0 2 1 2 0 1 1 1 0 8 -1 5 0 16 1 2 0 6 1 1 0 3 -1 2 0 6 -1 1 0 2 1 2 0 2 1 2 0 2 1 1 0 1 1 1 0 1 -1 2 1 1 0 3 1 1 0 1 -1 1 0 3 1 2 -1 1 0 1 -1 2 0 3 1 1 0 2 -1 1 0 1 1 1 0 3 -1 1 0 2 -1 2 0 2 -1 2 0 3 1 2 0 1 1 1 0 1 1 1 0 1 1 2 0 3 -1 2 0 1 -1 1 1 1 -1 1 1 1 -1 2 0 1 1 1 0 6 1 1 -1 1 0 3 -1 1 0 4 1 1 0 1 -1 1 1 2 0 5 1 1 0 1 -1 2 0 1 -1 2 0 1 1 1 0 9 1 1 0 1 -1 1 1 2 0 1 -1 1 0 5 -1 1 0 2 -1 2 0 21 1 1 0 2 1 1 0 3 1 1 0 4 -1 1 0 2 -1 1 0 3 -1 1 0 11 1 1 0 1 1 1 0 3 1 1 0 3 1 1 0 1 -1 1 0 1 -1 1 0 3 -1 1 0 3 -1 1 0 18 1 2 0 2 1 5 0 3 -1 2 0 2 -1 2 0 10 1 2 -1 2 0 1 1 1 0 3 1 2 0 1 -1 2 0 2 -1 2 0 1 1 1 0 1 -1 1 0 4 1 1 0 6 1 1 0 1 1 1 0 2 -1 1 0 4 -1 1 1 1 0 1 -1 2 0 3 1 2 0 2 1 1 0 1 -1 1 0 2 1 1 0 2 -1 1 0 2 1 1 -1 2 0 3 -1 1 0 2 1 1 0 1 1 1 0 4 1 1 0 5 -1 3 0 3 -1 1 0 4 -1 1 1 2 0 4 1 2 0 1 1 2 0 1 -1 2 1 4 -1 2 0 1 -1 2 1 1 0 2 -1 4 0 5 -1 1 0 12 1 2 0 3 1 1 0 1 1 1 0 4 -1 2 0 3 -1 1 0 1 -1 1 0 4 1 1 0 3 1 1 0 2 1 3 0 7 1 1 0 1 -1 2 0 2 1 1 0 1 1 1 0 4 1 1 0 2 -1 1 1 1 0 1 -1 1 0 1 1 1 0 1 -1 2 0 1 1 1 0 1 1 1 -1 2 0 1 -1 2 0 1 1 1 0 2 -1 1 1 1 0 5 1 1 0 3 -1 1 0 2 -1 1 0 4 -1 1 0 3 1 2 -1 1 0 2 1 1 0 3 1 1 0 2 -1 1 0 4 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 0 3 1 3 0 2 -1 2 1 1 0 4 -1 3 0 1 1 1 0 1 1 1 -1 1 0 2 1 1 0 3 1 1 0 1 -1 1 0 4 1 1 -1 1 0 3 -1 1 0 1 1 1 0 1 -1 1 1 1 0 5 1 2 0 1 -1 1 0 2 -1 1 0 5 -1 2 1 1 0 2 1 1 0 2 -1 1 1 5 -1 1 0 2 -1 1 0 4 -1 4 0 1 1 4 0 1 1 1 0 5 1 1 -1 2 0 1 -1 1 0 1 -1 1 0 4 1 1 -1 1 1 1 0 1 -1 1 0 2 1 1 -1 1 0 3 -1 1 1 1 -1 1 0 4 -1 1 0 4 1 1 -1 1 1 1 0 1 1 1 0 3 1 1 0 3 -1 1 0 2 1 1 -1 1 1 1 0 1 1 1 -1 1 0 1 1 1")
bounced = [0] * 1296
trade_of = unpacked("0 1 3 1 1 1 2 1 0 1 6 1 3 1 4 1 0 1 7 1 3 1 5 1 0 1 5 1 3 2 0 1 3 1 -2 1 4 1 0 1 3 1 -1 1 3 1 0 1 3 1 -3 1 5 1 0 1 2 1 1 2 0 1 1 2 0 3 3 1 -3 1 0 2 3 1 -3 1 1 1 -6 1 -1 1 -4 1 1 1 -4 1 -2 1 -1 1 1 1 -2 1 -1 1 0 2 5 1 0 1 5 1 0 1 3 1 1 1 2 1 0 1 1 1 0 1 1 1 0 2 3 1 -3 1 0 1 1 1 0 1 1 2 -1 2 1 2 -1 2 1 2 -2 1 2 1 -3 1 0 1 1 1 2 1 -1 1 0 1 2 1 -1 1 3 1 1 1 -1 2 1 2 -2 1 0 1 -1 1 1 1 0 1 3 1 -3 1 1 1 -1 1 1 1 -1 1 1 1 2 1 0 1 3 1 1 1 0 2 1 2 4 1 2 3 0 1 2 1 0 1 4 1 0 1 3 1 2 1 -5 1 -11 1 -7 1 -8 1 -6 1 -10 1 -7 1 -9 1 -8 1 -11 1 -9 1 -10 1 0 1152")
folds = [0] * 1296
came = [0] * 1296
struck = [0] * 1296
arriving = [0] * 1296
took = [0] * 1296
gave = [0] * 1296
offer = [0] * 1296
x_n = [0] * 1296
x_polarity = [0] * 1296
x_charge = [0] * 1296
arriving_polarity = [0] * 1296
put_polarity = [0] * 1296
wrote_polarity = [0] * 1296
arriving_charge = [0] * 1296
put_charge = [0] * 1296
wrote_charge = [0] * 1296
arriving_bounced = [0] * 1296
put_bounced = [0] * 1296
wrote_bounced = [0] * 1296
flip_polarity = [0] * 12
flip_charge = [0] * 12
there = unpacked("1 12 0 96")
source = unpacked("-1 12 0 31 1 1 0 2 1 2 0 1 1 1 0 5 -1 1 0 2 -1 2 0 2 1 1 0 1 1 1 0 2 1 2 0 4 -1 2 0 1 -1 1 0 3 -1 1 0 1 1 2 0 1 1 1 0 5 -1 1 0 2 -1 2 0 1 -1 1 0 10")
into = unpacked("-1 12 0 96")
density = unpacked("1 12 0 96")
met = [0] * 108
made = [0] * 108
made_at = [0] * 108
grew_n = [0] * 108
folded_at = [0] * 108
last = [0] * 108
newest = [0] * 108
returning = [0] * 108
lose = [0] * 108
best = [0] * 108
pick = [0] * 108
landing = [0] * 108
landing2 = [0] * 108
body_next = unpacked("-1 12 0 31 47 1 0 2 48 1 50 1 0 1 62 1 0 5 -47 1 0 2 -48 1 -50 1 0 1 1 1 65 1 0 1 68 1 0 2 69 1 80 1 0 4 -63 1 -65 1 0 1 -68 1 0 2 14 1 -80 1 0 1 84 1 86 1 0 7 -83 1 0 2 -84 1 -86 1 0 12")
body_next_new = [0] * 108
fired = [0] * 108
dropped = [0] * 1296
momentum = [0] * 3
hold_p = [0] * 3
was_p = [0] * 3
owed_p = [0] * 3
room_s = [0] * 2
advance = [0] * 3
turn_p = [0] * 3
moved = [0] * 1
stand = unpacked("1024 1")
going = [0] * 1
blocked = [0] * 1
against = [0] * 1
swing = [0] * 1
on = [0] * 1
body_head = unpacked("43 1")
body_size = unpacked("13 1")
gate = unpacked("1 12")
across = unpacked("191 1 1090 1 225 1 44 1 1267 1 402 1 1121 1 256 1 195 1 1094 1 229 1 48 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 -1248 1 48 1 264 1 -1068 1 228 1 -1068 1 228 2 -1284 1 12 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 2 264 1 228 5 12 2 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 1 -1248 1 264 1 228 1 -1068 1 228 1 -1068 1 228 1 12 1 -1284 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4")
opposite = unpacked("11 1 10 1 9 1 8 1 7 1 6 1 5 1 4 1 3 1 2 1 1 1 0 1 12 1284")
unit = unpacked("-181 2 0 1 -181 1 0 1 -181 2 0 1 181 1 -181 1 181 1 0 1 181 1 0 1 -181 1 181 1 -181 1 362 1 181 2 -362 1 181 1 0 1 181 2 0 1 181 3 -362 1 181 1 -181 1 362 1 181 1 0 1 -181 1")
offset = unpacked("-1 2 0 1 -1 1 0 1 -1 2 0 1 1 1 -1 1 1 1 0 1 1 1 0 1 -1 1 1 1 -1 1 2 1 1 2 -2 1 1 1 0 1 1 2 0 1 1 3 -2 1 1 1 -1 1 2 1 1 1 0 1 -1 1")
bright = unpacked("1073741824 12")
mass = unpacked("5111808 1")
weighs = unpacked("5111808 1")
moves = [0] * 1
choose_polarity = unpacked("1 1 -1 1 1 2 -1 1 1 1 -1 1 1 2 -1 1 1 2")
choose_charge = unpacked("1 12")
M = 0xffffffff


# The same draw for the same tick, rule and place, on any machine: nothing is kept between draws.
def mix(h):
    h &= M; h ^= h >> 16; h = h * 0x85ebca6b & M; h ^= h >> 13; h = h * 0xc2b2ae35 & M
    return h ^ (h >> 16)


def rnd(k, i):
    return mix((mix(mix(seed + tick * 0x9e3779b1) + k * 0x85ebca77)) ^ (i * 0xc2b2ae3d & M)) >> 1


def mixed(h, v):
    return mix(h ^ (v * 0x9e3779b1 & M)) >> 1


def quotient(a, b):
    """Towards nought, as every other language has it."""
    q = abs(a) // abs(b)
    return q if (a < 0) == (b < 0) else -q


def root(x):
    """The whole part of a square root."""
    if x < 2:
        return x
    a, b = x, x // 2 + 1
    while b < a:
        a, b = b, (b + x // b) // 2
    return a


def begin():
    for s in range(S):
        on[s] = 1


def rule0():
    for r in range(P * W):
        o = across[r]
        if (o > r):
            if ((there[quotient(r, W)] == 1) and (there[quotient(o, W)] == 1)):
                flip = (rnd(31, r) % 2)
                a = (r if (flip == 0) else o)
                b = (o if (flip == 0) else r)
                if ((active[a] > 0) and (active[b] > 0)):
                    if (polarity[a] == polarity[b]):
                        put_bounced[a] += 1
                        wrote_bounced[a] += 1
                        put_bounced[b] += 1
                        wrote_bounced[b] += 1
                        v0 = across[a]
                        if (v0 >= 0):
                            v1 = quotient(v0, W)
                            if (there[v1] != 1):
                                there[v1] = 2
                            else:
                                grew_n[v1] += 1
                                v2 = v1
                                for i in range(64):
                                    if (v2 >= 0):
                                        density[v2] += 1
                                        v2 = into[v2]
                    else:
                        if ((charge[a] + charge[b]) == 0):
                            took[a] += 1
                            took[b] += 1
                            v3 = opposite[a]
                            if (not (active[v3] > 0)):
                                v4 = opposite[a]
                                v5 = across[v4]
                                if (v5 >= 0):
                                    v6 = quotient(v5, W)
                                    if (there[v6] != 1):
                                        there[v6] = 2
                                    else:
                                        grew_n[v6] += 1
                                        v7 = v6
                                        for i in range(64):
                                            if (v7 >= 0):
                                                density[v7] += 1
                                                v7 = into[v7]
                            v8 = opposite[b]
                            if (not (active[v8] > 0)):
                                v9 = opposite[b]
                                v10 = across[v9]
                                if (v10 >= 0):
                                    v11 = quotient(v10, W)
                                    if (there[v11] != 1):
                                        there[v11] = 2
                                    else:
                                        grew_n[v11] += 1
                                        v12 = v11
                                        for i in range(64):
                                            if (v12 >= 0):
                                                density[v12] += 1
                                                v12 = into[v12]
                            v13 = quotient(a, W)
                            v14 = quotient(b, W)
                            folds[a] += 1
                            struck[a] = (tick + 1)
                            met[v13] += 1
                            met[v14] += 1
                            if ((into[v13] < 0) and (into[v14] < 0)):
                                offer[a] = (1 + rnd(30, r))
                        else:
                            put_bounced[a] += 1
                            wrote_bounced[a] += 1
                            put_bounced[b] += 1
                            wrote_bounced[b] += 1
                            v15 = across[a]
                            if (v15 >= 0):
                                v16 = quotient(v15, W)
                                if (there[v16] != 1):
                                    there[v16] = 2
                                else:
                                    grew_n[v16] += 1
                                    v17 = v16
                                    for i in range(64):
                                        if (v17 >= 0):
                                            density[v17] += 1
                                            v17 = into[v17]


def rule0_there():
    for n in range(P):
        if (there[n] == 2):
            there[n] = 1


def rule0_done():
    for r in range(P * W):
        if ((took[r] > 0) or (gave[r] > 0)):
            active[r] = (0 if (took[r] > 0) else 1)
            took[r] = 0
            gave[r] = 0
        if (wrote_polarity[r] > 0):
            polarity[r] = max((-1), min(1, put_polarity[r]))
            put_polarity[r] = 0
            wrote_polarity[r] = 0
        if (wrote_charge[r] > 0):
            charge[r] = max((-1), min(1, put_charge[r]))
            put_charge[r] = 0
            wrote_charge[r] = 0
        if (wrote_bounced[r] > 0):
            bounced[r] = max(0, min(1, put_bounced[r]))
            put_bounced[r] = 0
            wrote_bounced[r] = 0
        if (active[r] == 0):
            polarity[r] = 0
        if (active[r] == 0):
            charge[r] = 0
        if (active[r] == 0):
            bounced[r] = 0


def rule0_coin():
    for r in range(P * W):
        if (offer[r] > 0):
            u = quotient(r, W)
            v = quotient(across[r], W)
            if (u != v):
                best[u] = max(best[u], offer[r])
                best[v] = max(best[v], offer[r])


def rule0_pick():
    for r in range(P * W):
        if (offer[r] > 0):
            u = quotient(r, W)
            v = quotient(across[r], W)
            if (best[u] == offer[r]):
                pick[u] = max(pick[u], (r + 1))
            if (best[v] == offer[r]):
                pick[v] = max(pick[v], (r + 1))


def rule0_take():
    for n in range(P):
        r = (pick[n] - 1)
        if (r >= 0):
            u = quotient(r, W)
            v = quotient(across[r], W)
            if (((n == u) and (pick[v] == (r + 1))) and (u != v)):
                body = source[v]
                free = 1
                if (body >= 0):
                    free = 0
                    if (source[u] != body):
                        dd = (r - (quotient(r, W) * W))
                        momentum[(body * 3)] -= offset[(dd * 3)]
                        momentum[((body * 3) + 1)] -= offset[((dd * 3) + 1)]
                        momentum[((body * 3) + 2)] -= offset[((dd * 3) + 2)]
                if (free == 1):
                    landing[n] = (v + 1)


def rule0_fold():
    for n in range(P):
        v = (landing[n] - 1)
        if (v >= 0):
            into[v] = n
            folded_at[v] = tick
            density[n] += density[v]
            if (source[v] >= 0):
                source[n] = source[v]
                source[v] = (-1)


def rule0_clear():
    for n in range(P):
        best[n] = 0
        pick[n] = 0
        landing[n] = 0


def rule0_offered():
    for r in range(P * W):
        offer[r] = 0


def rule0_held():
    for n in range(P):
        last[n] = 0
        newest[n] = 0


def rule0_newest():
    for n in range(P):
        k = into[n]
        if (k >= 0):
            newest[k] = max(newest[k], (folded_at[n] + 1))


def rule0_last():
    for n in range(P):
        k = into[n]
        if (k >= 0):
            if (newest[k] == (folded_at[n] + 1)):
                last[k] = max(last[k], (n + 1))


def rule1():
    for r in range(P * W):
        if (there[quotient(r, W)] == 1):
            if (active[r] > 0):
                v0 = (1 if (bounced[r] == 1) else 0)
                v1 = opposite[r]
                v2 = across[v1]
                v3 = (opposite[max(v2, 0)] if (v2 >= 0) else (-1))
                v5 = quotient(r, W)
                v6 = (r - (v5 * W))
                v4 = r
                if (charge[r] != 0):
                    v7 = 0
                    v8 = 0
                    v9 = 0
                    for v14 in range(W):
                        v13 = ((v5 * W) + v14)
                        if ((v14 != v6) and (active[v13] > 0)):
                            if (0 == 1):
                                v9 = (v9 + (polarity[v13] * 256))
                            else:
                                v7 = (v7 + (polarity[v13] * unit[(v14 * 3)]))
                                v8 = (v8 + (polarity[v13] * unit[((v14 * 3) + 1)]))
                                v9 = (v9 + (polarity[v13] * unit[((v14 * 3) + 2)]))
                    v10 = root((((v7 * v7) + (v8 * v8)) + (v9 * v9)))
                    if ((rnd(32, r) % 256) < v10):
                        ux = unit[(v6 * 3)]
                        uy = unit[((v6 * 3) + 1)]
                        uz = unit[((v6 * 3) + 2)]
                        cx = (charge[r] * ((uy * v9) - (uz * v8)))
                        cy = (charge[r] * ((uz * v7) - (ux * v9)))
                        cz = (charge[r] * ((ux * v8) - (uy * v7)))
                        v11 = (-100000)
                        v12 = 0
                        v15 = 0
                        for e2 in range(W):
                            ex = unit[(e2 * 3)]
                            ey = unit[((e2 * 3) + 1)]
                            ez = unit[((e2 * 3) + 2)]
                            over = (((ex * cx) + (ey * cy)) + (ez * cz))
                            along = (((ex * ux) + (ey * uy)) + (ez * uz))
                            if (((e2 != v6) and (over > 0)) and (across[((v5 * W) + e2)] >= 0)):
                                if ((along > v11) or ((along == v11) and (over > v12))):
                                    v11 = along
                                    v12 = over
                                    v4 = ((v5 * W) + e2)
                                    v15 = 1
                                else:
                                    if ((along == v11) and (over == v12)):
                                        v15 = (v15 + 1)
                                        if ((rnd(33, ((r * W) + e2)) % v15) == 0):
                                            v4 = ((v5 * W) + e2)
                v16 = across[v4]
                v17 = (opposite[max(v16, 0)] if (v16 >= 0) else (-1))
                v18 = (v3 if (v0 == 1) else v17)
                if (v18 >= 0):
                    arriving[v18] += active[r]
                    came[v18] = max(came[v18], (r + 1))
                    arriving_polarity[v18] += polarity[r]
                    arriving_charge[v18] += charge[r]
                    v19 = quotient(v18, W)
                    if (there[v19] != 1):
                        there[v19] = 2


def rule1_there():
    for n in range(P):
        if (there[n] == 2):
            there[n] = 1


def rule1_land():
    for r in range(P * W):
        active[r] = min(arriving[r], 1)
        an_ = arriving[r]
        ap_ = arriving_polarity[r]
        aq_ = arriving_charge[r]
        polarity[r] = (max((-1), min(1, arriving_polarity[r])) if (active[r] > 0) else 0)
        x_polarity[r] = ((arriving_polarity[r] - polarity[r]) if (active[r] > 0) else 0)
        arriving_polarity[r] = 0
        if (polarity[r] == 0):
            active[r] = 0
        charge[r] = (max((-1), min(1, arriving_charge[r])) if (active[r] > 0) else 0)
        x_charge[r] = ((arriving_charge[r] - charge[r]) if (active[r] > 0) else 0)
        arriving_charge[r] = 0
        bounced[r] = 0
        x_n[r] = (x_polarity[r] if (x_polarity[r] > 0) else (0 - x_polarity[r]))
        if (an_ >= 2):
            pa_ = (ap_ if (ap_ > 0) else (0 - ap_))
            qa_ = (aq_ if (aq_ > 0) else (0 - aq_))
            m_ = (pa_ if (pa_ > qa_) else qa_)
            if (((m_ - pa_) % 2) != 0):
                m_ = (m_ + 1)
            if (m_ == 0):
                active[r] = 0
                polarity[r] = 0
                charge[r] = 0
                x_polarity[r] = 0
                x_charge[r] = 0
                x_n[r] = 0
            else:
                active[r] = 1
                polarity[r] = (1 if (ap_ > 0) else ((-1) if (ap_ < 0) else (1 if ((rnd(4091, r) % 2) == 0) else (-1))))
                cs_ = (1 if (aq_ > 0) else ((-1) if (aq_ < 0) else 0))
                charge[r] = (cs_ if (qa_ == m_) else (cs_ if ((rnd(4092, r) % 2) == 0) else 0))
                x_polarity[r] = (ap_ - polarity[r])
                x_charge[r] = (aq_ - charge[r])
                x_n[r] = (m_ - 1)
        arriving[r] = 0


def rule1_xland():
    for n in range(P):
        for d in range(W):
            o = ((n * W) + d)
            if (x_n[o] > 0):
                pr_ = x_polarity[o]
                qr_ = x_charge[o]
                left_ = x_n[o]
                for j in range(W):
                    if (left_ > 0):
                        k = 0
                        to = (-1)
                        for e in range(W):
                            t = ((n * W) + e)
                            if ((active[t] == 0) and (across[t] >= 0)):
                                k = (k + 1)
                                if ((rnd((4093 + j), ((o * W) + e)) % k) == 0):
                                    to = t
                        if (to >= 0):
                            active[to] = 1
                            polarity[to] = ((-1) if (pr_ < 0) else 1)
                            pr_ = (pr_ - polarity[to])
                            charge[to] = (1 if (qr_ > 0) else ((-1) if (qr_ < 0) else 0))
                            qr_ = (qr_ - charge[to])
                            left_ = (left_ - 1)
                x_n[o] = left_
                x_polarity[o] = pr_
                x_charge[o] = qr_


def rule1_xback():
    for r in range(P * W):
        xb_ = across[r]
        if (xb_ >= 0):
            o = opposite[xb_]
            if ((x_n[o] > 0) and (active[r] == 0)):
                active[r] = 1
                polarity[r] = ((-1) if (x_polarity[o] < 0) else 1)
                x_polarity[o] -= polarity[r]
                charge[r] = (1 if (x_charge[o] > 0) else ((-1) if (x_charge[o] < 0) else 0))
                x_charge[o] -= charge[r]
                x_n[o] -= 1


def rule1_xdrop():
    for r in range(P * W):
        if (x_n[r] > 0):
            dropped[r] += x_n[r]


def rule1_xclear():
    for r in range(P * W):
        x_n[r] = 0
        x_polarity[r] = 0
        x_charge[r] = 0


def rule2():
    for n in range(P):
        if (there[n] == 1):
            off = (rnd(60, n) % 33)
            pick = (rnd(61, n) % 16)
            st = 1
            if ((pick % 8) == 0):
                st = 1
            if ((pick % 8) == 1):
                st = 4
            if ((pick % 8) == 2):
                st = 7
            if ((pick % 8) == 3):
                st = 10
            if ((pick % 8) == 4):
                st = 14
            if ((pick % 8) == 5):
                st = 17
            if ((pick % 8) == 6):
                st = 20
            if ((pick % 8) == 7):
                st = 25
            for j in range(33):
                k = (((j * st) + off) % 33)
                if (pick >= 8):
                    k = ((33 - 1) - k)
                a = ((n * W) + trade_of[(k * 4)])
                b = ((n * W) + trade_of[((k * 4) + 1)])
                e = ((n * W) + trade_of[((k * 4) + 2)])
                f = ((n * W) + trade_of[((k * 4) + 3)])
                if ((((active[a] > 0) and (active[b] > 0)) and (active[e] == 0)) and (active[f] == 0)):
                    if ((rnd(59, ((n * 33) + k)) % 2) == 0):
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
                else:
                    if ((((active[a] == 0) and (active[b] == 0)) and (active[e] > 0)) and (active[f] > 0)):
                        if ((rnd(59, ((n * 33) + k)) % 2) == 0):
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


def rule3():
    for n in range(P):
        if ((there[n] == 1) and (1 == 1)):
            ok = 1
            any = 0
            for d in range(W):
                r = ((n * W) + d)
                b = opposite[r]
                if ((active[r] == 0) and (active[b] == 0)):
                    any = 1
                    q = across[r]
                    if ((q >= 0) and (there[quotient(q, W)] == 1)):
                        if (active[opposite[q]] > 0):
                            ok = 0
            if ((ok == 1) and (any == 1)):
                for d in range(W):
                    r = ((n * W) + d)
                    b = opposite[r]
                    if ((active[r] == 0) and (active[b] == 0)):
                        q = across[r]
                        if ((q >= 0) and (there[quotient(q, W)] == 1)):
                            gave[opposite[q]] += 1
                            put_polarity[opposite[q]] += ((1 if ((rnd(78, min(r, b)) % 2) == 0) else (-1)) * (1 if (r < b) else (-1)))
                if (0 == 0):
                    for v0 in range(W):
                        v1 = ((n * W) + v0)
                        folds[v1] = 0
                    v2 = ((last[n] - 1) if (into[n] < 0) else n)
                    if (v2 >= 0):
                        returning[v2] = 1
                    else:
                        v3 = (-1)
                        for v4 in range(W):
                            v5 = ((n * W) + v4)
                            v6 = across[v5]
                            if ((v3 < 0) and (v6 >= 0)):
                                v7 = quotient(v6, W)
                                if (there[v7] != 1):
                                    v3 = v7
                        if (v3 >= 0):
                            there[v3] = 2
                        else:
                            density[n] += 1
                    made[n] += 1
                    made_at[n] = (tick + 1)
                fired[n] = 1


def rule3_done():
    for r in range(P * W):
        if (gave[r] > 0):
            active[r] = 1
            gave[r] = 0
            charge[r] = 0
            bounced[r] = 0
            polarity[r] = (1 if (put_polarity[r] > 0) else ((-1) if (put_polarity[r] < 0) else (1 if ((rnd(79, r) % 2) == 0) else (-1))))
            put_polarity[r] = 0


def rule3_hand():
    for n in range(P):
        if (fired[n] == 1):
            fired[n] = 0
            v0 = 0
            for v1 in range(W):
                v2 = ((n * W) + v1)
                v3 = across[v2]
                v4 = (quotient(v3, W) if (v3 >= 0) else (-1))
                if ((((v2 - (quotient(v2, W) * W)) >= WAYS) and (not (active[v2] > 0))) and (v4 >= 0)):
                    v0 = (v0 + 1)
            v5 = 0
            for v6 in range(W):
                v7 = ((n * W) + v6)
                v8 = across[v7]
                v9 = (quotient(v8, W) if (v8 >= 0) else (-1))
                if (((not ((v7 - (quotient(v7, W) * W)) >= WAYS)) and (not (active[v7] > 0))) and (v9 >= 0)):
                    v5 = (v5 + 1)
            v10 = min(v0, v5)
            v11 = 0
            for v12 in range(W):
                v13 = ((n * W) + v12)
                v14 = across[v13]
                v15 = (quotient(v14, W) if (v14 >= 0) else (-1))
                if ((((v13 - (quotient(v13, W) * W)) >= WAYS) and (not (active[v13] > 0))) and (v15 >= 0)):
                    v11 = (v11 + 1)
            v16 = (rnd(64, n) % max(1, v11))
            v17 = 0
            for v18 in range(W):
                v19 = ((n * W) + v18)
                v20 = across[v19]
                v21 = (quotient(v20, W) if (v20 >= 0) else (-1))
                if (((not ((v19 - (quotient(v19, W) * W)) >= WAYS)) and (not (active[v19] > 0))) and (v21 >= 0)):
                    v17 = (v17 + 1)
            v22 = (rnd(65, n) % max(1, v17))
            v23 = 0
            for v24 in range(W):
                v25 = ((n * W) + v24)
                v26 = across[v25]
                v27 = (quotient(v26, W) if (v26 >= 0) else (-1))
                if ((((v25 - (quotient(v25, W) * W)) >= WAYS) and (not (active[v25] > 0))) and (v27 >= 0)):
                    if ((((v23 - v16) + v11) % max(1, v11)) < v10):
                        gave[v25] += 1
                    v23 = (v23 + 1)
            v28 = 0
            for v29 in range(W):
                v30 = ((n * W) + v29)
                v31 = across[v30]
                v32 = (quotient(v31, W) if (v31 >= 0) else (-1))
                if ((((v30 - (quotient(v30, W) * W)) >= WAYS) and (not (active[v30] > 0))) and (v32 >= 0)):
                    if ((((v28 - v16) + v11) % max(1, v11)) < v10):
                        put_polarity[v30] += 1
                        wrote_polarity[v30] += 1
                    v28 = (v28 + 1)
            v33 = 0
            for v34 in range(W):
                v35 = ((n * W) + v34)
                v36 = across[v35]
                v37 = (quotient(v36, W) if (v36 >= 0) else (-1))
                if (((not ((v35 - (quotient(v35, W) * W)) >= WAYS)) and (not (active[v35] > 0))) and (v37 >= 0)):
                    if ((((v33 - v22) + v17) % max(1, v17)) < v10):
                        gave[v35] += 1
                    v33 = (v33 + 1)
            v38 = (-1)
            v39 = 0
            for v40 in range(W):
                v41 = ((n * W) + v40)
                v42 = across[v41]
                v43 = (quotient(v42, W) if (v42 >= 0) else (-1))
                if (((not ((v41 - (quotient(v41, W) * W)) >= WAYS)) and (not (active[v41] > 0))) and (v43 >= 0)):
                    if ((((v39 - v22) + v17) % max(1, v17)) < v10):
                        put_polarity[v41] += v38
                        wrote_polarity[v41] += 1
                    v39 = (v39 + 1)


def rule3_handdone():
    for r in range(P * W):
        if ((took[r] > 0) or (gave[r] > 0)):
            active[r] = (0 if (took[r] > 0) else 1)
            took[r] = 0
            gave[r] = 0
        if (wrote_polarity[r] > 0):
            polarity[r] = max((-1), min(1, put_polarity[r]))
            put_polarity[r] = 0
            wrote_polarity[r] = 0
        if (wrote_charge[r] > 0):
            charge[r] = max((-1), min(1, put_charge[r]))
            put_charge[r] = 0
            wrote_charge[r] = 0
        if (wrote_bounced[r] > 0):
            bounced[r] = max(0, min(1, put_bounced[r]))
            put_bounced[r] = 0
            wrote_bounced[r] = 0


def rule3_lose():
    for n in range(P):
        if (returning[n] == 1):
            k = into[n]
            on = (1 if (k >= 0) else 0)
            for i in range(64):
                if (on == 1):
                    lose[k] += density[n]
                    if ((returning[k] == 1) or (into[k] < 0)):
                        on = 0
                    else:
                        k = into[k]


def rule3_return():
    for n in range(P):
        density[n] -= lose[n]
        lose[n] = 0
        if (returning[n] == 1):
            into[n] = (-1)
            returning[n] = 0


def rule3_held():
    for n in range(P):
        last[n] = 0
        newest[n] = 0


def rule3_newest():
    for n in range(P):
        k = into[n]
        if (k >= 0):
            newest[k] = max(newest[k], (folded_at[n] + 1))


def rule3_last():
    for n in range(P):
        k = into[n]
        if (k >= 0):
            if (newest[k] == (folded_at[n] + 1)):
                last[k] = max(last[k], (n + 1))


def rule3_there():
    for n in range(P):
        if (there[n] == 2):
            there[n] = 1


def rule4():
    for r in range(P * W):
        if (there[quotient(r, W)] == 1):
            v0 = quotient(r, W)
            v1 = source[v0]
            v2 = 0
            if (v1 >= 0):
                if (((on[v1] > 0) and (gate[(((v1 * W) + r) - (v0 * W))] > 0)) and (rnd(80, r) < bright[(((v1 * W) + r) - (v0 * W))])):
                    v2 = 1
            v3 = quotient(r, W)
            v4 = source[v3]
            if ((v2 == 1) and (quotient(rnd(81, body_head[max(v4, 0)]), 2097152) < stand[v4])):
                v5 = quotient(r, W)
                v6 = source[v5]
                if (r >= 0):
                    if (not (active[r] > 0)):
                        gave[r] += 1
                        v7 = ((choose_polarity[((max(v6, 0) * W) + (r - (quotient(r, W) * W)))] * (1 - (2 * flip_polarity[((max(v6, 0) * W) + (r - (quotient(r, W) * W)))]))) if (v6 >= 0) else 0)
                        put_polarity[r] += v7
                        wrote_polarity[r] += 1
                        v8 = ((choose_charge[((max(v6, 0) * W) + (r - (quotient(r, W) * W)))] * (1 - (2 * flip_charge[((max(v6, 0) * W) + (r - (quotient(r, W) * W)))]))) if (v6 >= 0) else 0)
                        put_charge[r] += v8
                        wrote_charge[r] += 1
                    v9 = (r - (quotient(r, W) * W))
                    if (v6 >= 0):
                        momentum[((v6 * 3) + 0)] -= offset[((v9 * 3) + 0)]
                        was_p[((v6 * 3) + 0)] -= offset[((v9 * 3) + 0)]
                        momentum[((v6 * 3) + 1)] -= offset[((v9 * 3) + 1)]
                        was_p[((v6 * 3) + 1)] -= offset[((v9 * 3) + 1)]
                        momentum[((v6 * 3) + 2)] -= offset[((v9 * 3) + 2)]
                        was_p[((v6 * 3) + 2)] -= offset[((v9 * 3) + 2)]


def rule4_done():
    for r in range(P * W):
        if ((took[r] > 0) or (gave[r] > 0)):
            active[r] = (0 if (took[r] > 0) else 1)
            took[r] = 0
            gave[r] = 0
        if (wrote_polarity[r] > 0):
            polarity[r] = max((-1), min(1, put_polarity[r]))
            put_polarity[r] = 0
            wrote_polarity[r] = 0
        if (wrote_charge[r] > 0):
            charge[r] = max((-1), min(1, put_charge[r]))
            put_charge[r] = 0
            wrote_charge[r] = 0
        if (wrote_bounced[r] > 0):
            bounced[r] = max(0, min(1, put_bounced[r]))
            put_bounced[r] = 0
            wrote_bounced[r] = 0
        if (active[r] == 0):
            polarity[r] = 0
        if (active[r] == 0):
            charge[r] = 0
        if (active[r] == 0):
            bounced[r] = 0


def rule5():
    for s in range(S):
        moved[s] = 0
        going[s] = 0
        blocked[s] = 0
        against[s] = 0
        swing[s] = 0
        k = body_head[s]
        seen = 0
        fired = 0
        grew = 0
        for i in range(body_size[s]):
            if (k >= 0):
                for d in range(W):
                    o = across[((k * W) + d)]
                    if (o >= 0):
                        q = quotient(o, W)
                        if (source[q] != s):
                            seen = (seen + 1)
                            if (made_at[q] == (tick + 1)):
                                fired = (fired + 1)
                            grew = (grew + grew_n[q])
                k = body_next[k]
        room_s[(s * 2)] = ((room_s[(s * 2)] - quotient(room_s[(s * 2)], 256)) + quotient((fired * 4096), max(1, seen)))
        room_s[((s * 2) + 1)] = ((room_s[((s * 2) + 1)] - quotient(room_s[((s * 2) + 1)], 256)) + quotient((grew * 4096), max(1, seen)))
        a0 = quotient((quotient(room_s[(s * 2)], 256) * quotient(room_s[((s * 2) + 1)], 256)), (4096 * 3))
        for i in range(3):
            kick = (momentum[((s * 3) + i)] - was_p[((s * 3) + i)])
            hold_p[((s * 3) + i)] = ((hold_p[((s * 3) + i)] - quotient(hold_p[((s * 3) + i)], 256)) + (max((-64), min(64, kick)) * 4096))
        hx = max((-26000), min(26000, quotient(hold_p[(s * 3)], 256)))
        hy = max((-26000), min(26000, quotient(hold_p[((s * 3) + 1)], 256)))
        hz = max((-26000), min(26000, quotient(hold_p[((s * 3) + 2)], 256)))
        g = root((((hx * hx) + (hy * hy)) + (hz * hz)))
        nu = 0
        if ((g > 0) and (weighs[s] > 0)):
            t = quotient((a0 * 4096), g)
            wh = (quotient(weighs[s], 65536) * quotient(65536, 65536))
            wl = (weighs[s] - (quotient(weighs[s], 65536) * 65536))
            t8 = quotient(t, 256)
            r = 2000000000
            if (((wh == 0) or (t < quotient(2000000000, max(1, wh)))) and ((wl == 0) or (t8 < quotient(2000000000, max(1, wl))))):
                r = min(2000000000, (((t * wh) + quotient((t8 * wl), quotient(65536, 256))) + quotient(((t - (t8 * 256)) * quotient(wl, 256)), quotient(65536, 256))))
            if (r < 523000):
                nu = (root((4096 * (1024 + r))) - 2048)
            else:
                nu = ((64 * root((1024 + r))) - 2048)
        for i in range(3):
            h = max((-26000), min(26000, quotient(hold_p[((s * 3) + i)], 256)))
            owed_p[((s * 3) + i)] = ((owed_p[((s * 3) + i)] + (quotient(nu, 4096) * h)) + quotient(((nu - (quotient(nu, 4096) * 4096)) * h), 4096))
            whole = 0
            if (owed_p[((s * 3) + i)] >= 4096):
                whole = quotient(owed_p[((s * 3) + i)], 4096)
            if (owed_p[((s * 3) + i)] <= (-4096)):
                whole = (0 - quotient((0 - owed_p[((s * 3) + i)]), 4096))
            momentum[((s * 3) + i)] += whole
            owed_p[((s * 3) + i)] -= (whole * 4096)
            was_p[((s * 3) + i)] = momentum[((s * 3) + i)]
        if (moves[s] > 0):
            px = (momentum[(s * 3)] * 65536)
            py = (momentum[((s * 3) + 1)] * 65536)
            pz = (momentum[((s * 3) + 2)] * 65536)
            most = max(max(mass[s], max(px, (0 - px))), max(max(py, (0 - py)), max(pz, (0 - pz))))
            fine = max(1, quotient(20000, max(1, most)))
            cut = max(1, quotient(most, 20000))
            m = quotient((mass[s] * fine), cut)
            px = quotient((px * fine), cut)
            py = quotient((py * fine), cut)
            pz = quotient((pz * fine), cut)
            size = max(1, root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))))
            stand[s] = quotient((m * 1024), size)
            ix = quotient(((px * 1024) * FINE), size)
            iy = quotient(((py * 1024) * FINE), size)
            iz = quotient(((pz * 1024) * FINE), size)
            if (FINE > 1):
                pace = (1024 * FINE)
                closest = 0
                for d in range(WAYS):
                    toward = (((px * offset[(d * 3)]) + (py * offset[((d * 3) + 1)])) + (pz * offset[((d * 3) + 2)]))
                    o2 = (((offset[(d * 3)] * offset[(d * 3)]) + (offset[((d * 3) + 1)] * offset[((d * 3) + 1)])) + (offset[((d * 3) + 2)] * offset[((d * 3) + 2)]))
                    if (toward > 0):
                        c = quotient((toward * 512), max(1, root((o2 * 1024))))
                        reach = min((1024 * FINE), root((o2 * 1048576)))
                        if (c > closest):
                            closest = c
                            pace = reach
                        else:
                            if (c == closest):
                                pace = min(pace, reach)
                il = root((((ix * ix) + (iy * iy)) + (iz * iz)))
                if (il > pace):
                    ix = quotient((ix * pace), il)
                    iy = quotient((iy * pace), il)
                    iz = quotient((iz * pace), il)
            ax = (advance[(s * 3)] + ix)
            ay = (advance[((s * 3) + 1)] + iy)
            az = (advance[((s * 3) + 2)] + iz)
            advance[(s * 3)] = ax
            advance[((s * 3) + 1)] = ay
            advance[((s * 3) + 2)] = az
            most = 0
            ties = 0
            for d in range(WAYS):
                along = (((ax * offset[(d * 3)]) + (ay * offset[((d * 3) + 1)])) + (az * offset[((d * 3) + 2)]))
                stepsq = (1024 * (((offset[(d * 3)] * offset[(d * 3)]) + (offset[((d * 3) + 1)] * offset[((d * 3) + 1)])) + (offset[((d * 3) + 2)] * offset[((d * 3) + 2)])))
                fit = ((2 * along) - stepsq)
                if ((along >= stepsq) and (fit > 0)):
                    if (fit > most):
                        most = fit
                        going[s] = (d + 1)
                        ties = 1
                    else:
                        if (fit == most):
                            ties = (ties + 1)
                            if ((rnd(65521, ((body_head[s] * WAYS) + d)) % ties) == 0):
                                going[s] = (d + 1)


def rule5_room():
    for n in range(P):
        grew_n[n] = 0


def rule5_claim():
    for n in range(P):
        best = 0
        top = (-1)
        for e in range(W):
            q = across[((n * W) + e)]
            if (q >= 0):
                o = quotient(q, W)
                s = source[o]
                if (s >= 0):
                    if (going[s] > 0):
                        a = across[(((o * W) + going[s]) - 1)]
                        if (a >= 0):
                            if (quotient(a, W) == n):
                                c = rnd(65519, ((n * W) + e))
                                if (c > top):
                                    top = c
                                    best = (s + 1)
                                else:
                                    if (c == top):
                                        best = max(best, (s + 1))
        landing[n] = best


def rule5_ahead():
    for n in range(P):
        s = source[n]
        if (s >= 0):
            if (going[s] > 0):
                q = across[(((n * W) + going[s]) - 1)]
                free = 0
                if (q >= 0):
                    m = quotient(q, W)
                    if (((source[m] < 0) or (source[m] == s)) and (landing[m] == (s + 1))):
                        free = 1
                    if ((source[m] >= 0) and (source[m] != s)):
                        against[s] = max(against[s], (source[m] + 1))
                    nx = body_next[n]
                    nn = (-1)
                    if (nx >= 0):
                        q2 = across[(((nx * W) + going[s]) - 1)]
                        if (q2 >= 0):
                            nn = quotient(q2, W)
                    if (free == 1):
                        body_next_new[m] = nn
                if (free == 0):
                    blocked[s] = 1


def rule5_side():
    for s in range(S):
        if (((blocked[s] == 1) and (against[s] > 0)) and (going[s] > 0)):
            d = (going[s] - 1)
            best = 0
            pick = 0
            ties = 0
            for e in range(WAYS):
                sx = (offset[(e * 3)] - offset[(d * 3)])
                sy = (offset[((e * 3) + 1)] - offset[((d * 3) + 1)])
                sz = (offset[((e * 3) + 2)] - offset[((d * 3) + 2)])
                if (((sx != 0) or (sy != 0)) or (sz != 0)):
                    near = 0
                    for f in range(WAYS):
                        if (((offset[(f * 3)] == sx) and (offset[((f * 3) + 1)] == sy)) and (offset[((f * 3) + 2)] == sz)):
                            near = 1
                    ss = (((sx * sx) + (sy * sy)) + (sz * sz))
                    es = (((offset[(e * 3)] * sx) + (offset[((e * 3) + 1)] * sy)) + (offset[((e * 3) + 2)] * sz))
                    tx = ((offset[(e * 3)] * ss) - (es * sx))
                    ty = ((offset[((e * 3) + 1)] * ss) - (es * sy))
                    tz = ((offset[((e * 3) + 2)] * ss) - (es * sz))
                    open = 1
                    k = body_head[s]
                    for i in range(body_size[s]):
                        if (k >= 0):
                            a = across[((k * W) + e)]
                            if (a < 0):
                                open = 0
                            else:
                                if ((source[quotient(a, W)] >= 0) and (source[quotient(a, W)] != s)):
                                    open = 0
                            k = body_next[k]
                    if (((near == 1) and (open == 1)) and (((tx != 0) or (ty != 0)) or (tz != 0))):
                        fit = (((advance[(s * 3)] * offset[(e * 3)]) + (advance[((s * 3) + 1)] * offset[((e * 3) + 1)])) + (advance[((s * 3) + 2)] * offset[((e * 3) + 2)]))
                        if ((pick == 0) or (fit > best)):
                            best = fit
                            pick = (e + 1)
                            ties = 1
                        else:
                            if (fit == best):
                                ties = (ties + 1)
                                if ((rnd(65513, ((body_head[s] * WAYS) + e)) % ties) == 0):
                                    pick = (e + 1)
            if (pick > 0):
                swing[s] = (d + 1)
                going[s] = pick
                blocked[s] = 0


def rule5_claim2():
    for n in range(P):
        best = 0
        top = (-1)
        if (landing[n] == 0):
            for e in range(W):
                q = across[((n * W) + e)]
                if (q >= 0):
                    o = quotient(q, W)
                    s = source[o]
                    if (s >= 0):
                        if (swing[s] > 0):
                            a = across[(((o * W) + going[s]) - 1)]
                            if (a >= 0):
                                if ((quotient(a, W) == n) and ((source[n] < 0) or (source[n] == s))):
                                    c = rnd(65517, ((n * W) + e))
                                    if (c > top):
                                        top = c
                                        best = (s + 1)
                                    else:
                                        if (c == top):
                                            best = max(best, (s + 1))
        landing2[n] = best


def rule5_ahead2():
    for n in range(P):
        s = source[n]
        if (s >= 0):
            if (swing[s] > 0):
                q = across[(((n * W) + going[s]) - 1)]
                free = 0
                if (q >= 0):
                    m = quotient(q, W)
                    if (((source[m] < 0) or (source[m] == s)) and (landing2[m] == (s + 1))):
                        free = 1
                    nx = body_next[n]
                    nn = (-1)
                    if (nx >= 0):
                        q2 = across[(((nx * W) + going[s]) - 1)]
                        if (q2 >= 0):
                            nn = quotient(q2, W)
                    if (free == 1):
                        body_next_new[m] = nn
                if (free == 0):
                    blocked[s] = 1


def rule5_step():
    for n in range(P):
        s = source[n]
        if (s >= 0):
            if ((going[s] > 0) and (blocked[s] == 0)):
                source[n] = (-1)


def rule5_land():
    for n in range(P):
        s = (landing[n] - 1)
        if (s >= 0):
            if ((blocked[s] == 0) and (swing[s] == 0)):
                source[n] = s
                there[n] = 1
                body_next[n] = body_next_new[n]
                if (into[n] >= 0):
                    returning[n] = 1
            landing[n] = 0
        s2 = (landing2[n] - 1)
        if (s2 >= 0):
            if ((blocked[s2] == 0) and (swing[s2] > 0)):
                source[n] = s2
                there[n] = 1
                body_next[n] = body_next_new[n]
                if (into[n] >= 0):
                    returning[n] = 1
            landing2[n] = 0


def rule5_lose():
    for n in range(P):
        if (returning[n] == 1):
            k = into[n]
            on = (1 if (k >= 0) else 0)
            for i in range(64):
                if (on == 1):
                    lose[k] += density[n]
                    if ((returning[k] == 1) or (into[k] < 0)):
                        on = 0
                    else:
                        k = into[k]


def rule5_return():
    for n in range(P):
        density[n] -= lose[n]
        lose[n] = 0
        if (returning[n] == 1):
            into[n] = (-1)
            returning[n] = 0


def rule5_held():
    for n in range(P):
        last[n] = 0
        newest[n] = 0


def rule5_newest():
    for n in range(P):
        k = into[n]
        if (k >= 0):
            newest[k] = max(newest[k], (folded_at[n] + 1))


def rule5_last():
    for n in range(P):
        k = into[n]
        if (k >= 0):
            if (newest[k] == (folded_at[n] + 1)):
                last[k] = max(last[k], (n + 1))


def rule5_moved():
    for s in range(S):
        if (blocked[s] == 1):
            stand[s] = 1024
            reach = 1
            for d in range(WAYS):
                for i in range(3):
                    reach = max(reach, max(offset[((d * 3) + i)], (0 - offset[((d * 3) + i)])))
            for i in range(3):
                advance[((s * 3) + i)] = max((0 - (1024 * reach)), min((1024 * reach), advance[((s * 3) + i)]))
        if ((going[s] > 0) and (blocked[s] == 0)):
            moved[s] = going[s]
            h = across[(((body_head[s] * W) + going[s]) - 1)]
            if (h >= 0):
                body_head[s] = quotient(h, W)
            for i in range(3):
                advance[((s * 3) + i)] -= (1024 * offset[(((going[s] - 1) * 3) + i)])
            if (swing[s] > 0):
                d = (swing[s] - 1)
                e = (going[s] - 1)
                b = (against[s] - 1)
                sx = (offset[(e * 3)] - offset[(d * 3)])
                sy = (offset[((e * 3) + 1)] - offset[((d * 3) + 1)])
                sz = (offset[((e * 3) + 2)] - offset[((d * 3) + 2)])
                ss = (((sx * sx) + (sy * sy)) + (sz * sz))
                es = (((offset[(e * 3)] * sx) + (offset[((e * 3) + 1)] * sy)) + (offset[((e * 3) + 2)] * sz))
                tx = ((offset[(e * 3)] * ss) - (es * sx))
                ty = ((offset[((e * 3) + 1)] * ss) - (es * sy))
                tz = ((offset[((e * 3) + 2)] * ss) - (es * sz))
                tt = (((tx * tx) + (ty * ty)) + (tz * tz))
                sl = max(1, root((ss * 1048576)))
                tl = max(1, root((tt * 1048576)))
                fb = 1024
                if (moves[b] > 0):
                    tot = (mass[s] + mass[b])
                    k = (1 + quotient(tot, 2000000))
                    fb = (quotient((quotient(mass[b], k) * 1024), max(1, quotient(tot, k))) if (tot > 0) else 512)
                rx = (quotient((momentum[(s * 3)] * fb), 1024) - quotient((momentum[(b * 3)] * (1024 - fb)), 1024))
                ry = (quotient((momentum[((s * 3) + 1)] * fb), 1024) - quotient((momentum[((b * 3) + 1)] * (1024 - fb)), 1024))
                rz = (quotient((momentum[((s * 3) + 2)] * fb), 1024) - quotient((momentum[((b * 3) + 2)] * (1024 - fb)), 1024))
                ra = quotient(((((rx * sx) + (ry * sy)) + (rz * sz)) * 1024), sl)
                rc = quotient(((((rx * tx) + (ry * ty)) + (rz * tz)) * 1024), tl)
                rr = (2 * root((quotient((ra * ra), 4) + quotient((rc * rc), 4))))
                sg = ((-1) if (rc < 0) else 1)
                dx = (quotient((((0 - ra) * sx) * 1024), sl) + quotient(((((sg * rr) - rc) * tx) * 1024), tl))
                dy = (quotient((((0 - ra) * sy) * 1024), sl) + quotient(((((sg * rr) - rc) * ty) * 1024), tl))
                dz = (quotient((((0 - ra) * sz) * 1024), sl) + quotient(((((sg * rr) - rc) * tz) * 1024), tl))
                turn_p[(s * 3)] += dx
                turn_p[((s * 3) + 1)] += dy
                turn_p[((s * 3) + 2)] += dz
                if (moves[b] > 0):
                    turn_p[(b * 3)] -= dx
                    turn_p[((b * 3) + 1)] -= dy
                    turn_p[((b * 3) + 2)] -= dz
                av = (((advance[(s * 3)] * sx) + (advance[((s * 3) + 1)] * sy)) + (advance[((s * 3) + 2)] * sz))
                advance[(s * 3)] -= quotient((av * sx), ss)
                advance[((s * 3) + 1)] -= quotient((av * sy), ss)
                advance[((s * 3) + 2)] -= quotient((av * sz), ss)


def rule5_turned():
    for s in range(S):
        for i in range(3):
            momentum[((s * 3) + i)] += turn_p[((s * 3) + i)]
            was_p[((s * 3) + i)] += turn_p[((s * 3) + i)]
            turn_p[((s * 3) + i)] = 0


for tick in range(ticks):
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
hash = 0
for values in (active, folds, into, source,):
    for v in values:
        hash = mixed(hash, v)
print(json.dumps({"ticks": ticks, "hash": hash, "active": sum(active), "folds": sum(folds), "met": sum(met), "made": sum(made)}))

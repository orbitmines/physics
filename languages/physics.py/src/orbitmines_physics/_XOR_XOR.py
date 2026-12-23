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
#       a.deactivate
#       b.deactivate
#       a.vertex.fold(b.vertex)
#     }
#   }
#
#   rule /c "Movement, steered" | σ (x: Ray{active}) => x.hand(x.bounced == 1 ? x.behind.steps : x.steered.steps)
#
#   rule /4 "Arrival" (x: Ray) => x.settle
#
#   rule /M.2 "Creation" | ν (x: Vertex{neutral}) => {
#     sign := draw([1, 1], [1, -1])
#     x.unfold
#     x.rays.each.activate
#     x.rays.each.polarity = sign
#   }
#
#   rule /S.1 "Emission" (x: 1 Boundary{emits}) => {
#     x.ray.steps.activate
#     x.ray.steps.polarity = x.vertex.source.choose("polarity")(x.ray.exit)
#     x.ray.steps.charge = x.vertex.source.choose("charge")(x.ray.exit)
#   }
#
#   rule /S.v "Transport" (x: Source{moves}) => x.move
# }
#
import json
P, W, S, WAYS, seed, ticks = 108, 12, 1, 12, 1, 20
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
folds = [0] * 1296
came = [0] * 1296
struck = [0] * 1296
arriving = [0] * 1296
took = [0] * 1296
gave = [0] * 1296
offer = [0] * 1296
arriving_polarity = [0] * 1296
put_polarity = [0] * 1296
wrote_polarity = [0] * 1296
arriving_charge = [0] * 1296
put_charge = [0] * 1296
wrote_charge = [0] * 1296
arriving_bounced = [0] * 1296
put_bounced = [0] * 1296
wrote_bounced = [0] * 1296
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
body_next = unpacked("-1 12 0 31 47 1 0 2 48 1 50 1 0 1 62 1 0 5 -47 1 0 2 -48 1 -50 1 0 1 1 1 65 1 0 1 68 1 0 2 69 1 80 1 0 4 -63 1 -65 1 0 1 -68 1 0 2 14 1 -80 1 0 1 84 1 86 1 0 7 -83 1 0 2 -84 1 -86 1 0 12")
body_next_new = [0] * 108
momentum = [0] * 3
hold_p = [0] * 3
was_p = [0] * 3
owed_p = [0] * 3
room_s = [0] * 2
advance = [0] * 3
moved = [0] * 1
going = [0] * 1
blocked = [0] * 1
on = [0] * 1
body_head = unpacked("43 1")
body_size = unpacked("13 1")
gate = unpacked("1 12")
across = unpacked("191 1 1090 1 225 1 44 1 1267 1 402 1 1121 1 256 1 195 1 1094 1 229 1 48 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 -1248 1 48 1 264 1 -1068 1 228 1 -1068 1 228 2 -1284 1 12 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 2 264 1 228 5 12 2 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4 228 1 12 2 228 5 264 1 48 2 264 1 12 20 -24 4 -180 1 36 3 -204 2 12 2 -180 1 36 3 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 3 -180 1 12 2 -204 2 36 3 -180 1 -24 4 12 20 264 1 48 1 -1248 1 264 1 228 1 -1068 1 228 1 -1068 1 228 1 12 1 -1284 1 228 1 -24 4 12 20 -192 1 24 3 -204 2 12 2 -192 1 24 3 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 4 12 4 24 4 12 20 -24 4 36 4 12 4 36 4 -24 4 12 20 24 3 -192 1 12 2 -204 2 24 3 -192 1 12 20 -24 4")
opposite = unpacked("11 1 10 1 9 1 8 1 7 1 6 1 5 1 4 1 3 1 2 1 1 1 0 1 12 1284")
unit = unpacked("-181 2 0 1 -181 1 0 1 -181 2 0 1 181 1 -181 1 181 1 0 1 181 1 0 1 -181 1 181 1 -181 1 362 1 181 2 -362 1 181 1 0 1 181 2 0 1 181 3 -362 1 181 1 -181 1 362 1 181 1 0 1 -181 1")
offset = unpacked("-1 2 0 1 -1 1 0 1 -1 2 0 1 1 1 -1 1 1 1 0 1 1 1 0 1 -1 1 1 1 -1 1 2 1 1 2 -2 1 1 1 0 1 1 2 0 1 1 3 -2 1 1 1 -1 1 2 1 1 1 0 1 -1 1")
bright = unpacked("1073741824 12")
mass = unpacked("42 1")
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
        moved[s] = 0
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
                        took[a] += 1
                        took[b] += 1
                        v3 = quotient(a, W)
                        v4 = quotient(b, W)
                        folds[a] += 1
                        struck[a] = (tick + 1)
                        met[v3] += 1
                        met[v4] += 1
                        if ((into[v3] < 0) and (into[v4] < 0)):
                            offer[a] = (1 + rnd(30, r))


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
                        for e2 in range(W):
                            ex = unit[(e2 * 3)]
                            ey = unit[((e2 * 3) + 1)]
                            ez = unit[((e2 * 3) + 2)]
                            over = (((ex * cx) + (ey * cy)) + (ez * cz))
                            along = (((ex * ux) + (ey * uy)) + (ez * uz))
                            if ((((e2 != v6) and (over > 0)) and (across[((v5 * W) + e2)] >= 0)) and ((along > v11) or ((along == v11) and (over > v12)))):
                                v11 = along
                                v12 = over
                                v4 = ((v5 * W) + e2)
                v15 = across[v4]
                v16 = (opposite[max(v15, 0)] if (v15 >= 0) else (-1))
                v17 = (v3 if (v0 == 1) else v16)
                if (v17 >= 0):
                    arriving[v17] += active[r]
                    came[v17] = (r + 1)
                    arriving_polarity[v17] += polarity[r]
                    arriving_charge[v17] += charge[r]
                    v18 = quotient(v17, W)
                    if (there[v18] != 1):
                        there[v18] = 2


def rule1_there():
    for n in range(P):
        if (there[n] == 2):
            there[n] = 1


def rule2():
    for r in range(P * W):
        if (there[quotient(r, W)] == 1):
            if (1 == 1):
                active[r] = min(arriving[r], 1)
                polarity[r] = (max((-1), min(1, arriving_polarity[r])) if (active[r] > 0) else 0)
                arriving_polarity[r] = 0
                if (polarity[r] == 0):
                    active[r] = 0
                charge[r] = (max((-1), min(1, arriving_charge[r])) if (active[r] > 0) else 0)
                arriving_charge[r] = 0
                bounced[r] = 0
                arriving[r] = 0


def rule3():
    for n in range(P):
        if (there[n] == 1):
            v0 = 0
            for v1 in range(W):
                v2 = ((n * W) + v1)
                v0 = (v0 + active[v2])
            if ((source[n] < 0) and (v0 == 0)):
                v3 = (-1)
                v4 = (1 + 1)
                v5 = (rnd(64, n) % max(1, v4))
                v6 = v3
                if (v5 < 1):
                    v6 = 1
                v7 = v6
                for v8 in range(W):
                    v9 = ((n * W) + v8)
                    folds[v9] = 0
                v10 = ((last[n] - 1) if (into[n] < 0) else n)
                if (v10 >= 0):
                    returning[v10] = 1
                else:
                    v11 = (-1)
                    for v12 in range(W):
                        v13 = ((n * W) + v12)
                        v14 = across[v13]
                        if ((v11 < 0) and (v14 >= 0)):
                            v15 = quotient(v14, W)
                            if (there[v15] != 1):
                                v11 = v15
                    if (v11 >= 0):
                        there[v11] = 2
                    else:
                        density[n] += 1
                made[n] += 1
                made_at[n] = (tick + 1)
                for v16 in range(W):
                    v17 = ((n * W) + v16)
                    gave[v17] += 1
                for v18 in range(W):
                    v19 = ((n * W) + v18)
                    put_polarity[v19] += v7
                    wrote_polarity[v19] += 1


def rule3_there():
    for n in range(P):
        if (there[n] == 2):
            there[n] = 1


def rule3_done():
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


def rule4():
    for r in range(P * W):
        if (there[quotient(r, W)] == 1):
            v0 = quotient(r, W)
            v1 = source[v0]
            v2 = 0
            if (v1 >= 0):
                if ((((on[v1] > 0) and (moved[v1] == 0)) and (gate[(((v1 * W) + r) - (v0 * W))] > 0)) and (rnd(80, r) < bright[(((v1 * W) + r) - (v0 * W))])):
                    v2 = 1
            if (v2 == 1):
                v3 = across[r]
                v4 = (opposite[max(v3, 0)] if (v3 >= 0) else (-1))
                if (v4 >= 0):
                    gave[v4] += 1
                v5 = across[r]
                v6 = (opposite[max(v5, 0)] if (v5 >= 0) else (-1))
                v7 = quotient(r, W)
                v8 = source[v7]
                v9 = (choose_polarity[((max(v8, 0) * W) + (r - (quotient(r, W) * W)))] if (v8 >= 0) else 0)
                if (v6 >= 0):
                    put_polarity[v6] += v9
                    wrote_polarity[v6] += 1
                v10 = across[r]
                v11 = (opposite[max(v10, 0)] if (v10 >= 0) else (-1))
                v12 = quotient(r, W)
                v13 = source[v12]
                v14 = (choose_charge[((max(v13, 0) * W) + (r - (quotient(r, W) * W)))] if (v13 >= 0) else 0)
                if (v11 >= 0):
                    put_charge[v11] += v14
                    wrote_charge[v11] += 1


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
        going[s] = 0
        blocked[s] = 0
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
        if (g > 0):
            r = min(500000, (quotient((a0 * 4096), g) * max(1, mass[s])))
            nu = (root((4096 * (1024 + r))) - 2048)
        for i in range(3):
            h = max((-26000), min(26000, quotient(hold_p[((s * 3) + i)], 256)))
            owed_p[((s * 3) + i)] += quotient((nu * h), 4096)
            whole = 0
            if (owed_p[((s * 3) + i)] >= 4096):
                whole = quotient(owed_p[((s * 3) + i)], 4096)
            if (owed_p[((s * 3) + i)] <= (-4096)):
                whole = (0 - quotient((0 - owed_p[((s * 3) + i)]), 4096))
            momentum[((s * 3) + i)] += whole
            owed_p[((s * 3) + i)] -= (whole * 4096)
            was_p[((s * 3) + i)] = momentum[((s * 3) + i)]
        if (moves[s] > 0):
            px = momentum[(s * 3)]
            py = momentum[((s * 3) + 1)]
            pz = momentum[((s * 3) + 2)]
            most = max(max(mass[s], max(px, (0 - px))), max(max(py, (0 - py)), max(pz, (0 - pz))))
            fine = max(1, quotient(20000, max(1, most)))
            m = (mass[s] * fine)
            px = (px * fine)
            py = (py * fine)
            pz = (pz * fine)
            size = max(1, root(((((m * m) + (px * px)) + (py * py)) + (pz * pz))))
            advance[(s * 3)] += quotient((px * 1024), size)
            advance[((s * 3) + 1)] += quotient((py * 1024), size)
            advance[((s * 3) + 2)] += quotient((pz * 1024), size)
            most = 0
            for d in range(WAYS):
                along = (((advance[(s * 3)] * offset[(d * 3)]) + (advance[((s * 3) + 1)] * offset[((d * 3) + 1)])) + (advance[((s * 3) + 2)] * offset[((d * 3) + 2)]))
                if ((along > most) and (along >= (1024 * (((offset[(d * 3)] * offset[(d * 3)]) + (offset[((d * 3) + 1)] * offset[((d * 3) + 1)])) + (offset[((d * 3) + 2)] * offset[((d * 3) + 2)]))))):
                    most = along
                    going[s] = (d + 1)


def rule5_room():
    for n in range(P):
        grew_n[n] = 0


def rule5_claim():
    for n in range(P):
        best = 0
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
            if (blocked[s] == 0):
                source[n] = s
                there[n] = 1
                body_next[n] = body_next_new[n]
                if (into[n] >= 0):
                    returning[n] = 1
            landing[n] = 0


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
        if ((going[s] > 0) and (blocked[s] == 0)):
            moved[s] = going[s]
            h = across[(((body_head[s] * W) + going[s]) - 1)]
            if (h >= 0):
                body_head[s] = quotient(h, W)
            for i in range(3):
                advance[((s * 3) + i)] -= (1024 * offset[(((going[s] - 1) * 3) + i)])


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
hash = 0
for values in (active, folds, into, source,):
    for v in values:
        hash = mixed(hash, v)
print(json.dumps({"ticks": ticks, "hash": hash, "active": sum(active), "folds": sum(folds), "met": sum(met), "made": sum(made)}))

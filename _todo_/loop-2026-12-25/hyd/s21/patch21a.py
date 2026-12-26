import sys
p = sys.argv[1]; s = open(p).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:90], s.count(a)); s = s.replace(a, b)
rep("const noisy = ts.some(t => t.does === 'move' && t.steered) && s.D === 3, XS = noisy && s.extra",
    "const noisy = ts.some(t => t.does === 'move' && t.steered) && s.D === 3, XS = noisy && (!!s.extra || (() => { for (let r = 0; r < s.P * s.W; r++) if (s.across[r] < 0) return true; return false })())")
rep("    if (noisy && !s.extra) {", "    if (noisy && !XS) {")
rep("""      // ON AN EDITED SPACE the ways of a point are not the lattice's everywhere: a point with joins, or with lattice ways parted,
      // has ways of its own.""", """      // ON AN EDITED SPACE the ways of a point are not the lattice's everywhere: a point with joins, or with lattice ways parted,
      // has ways of its own - and so has a point with a way that leads nowhere, on any space (at the box's faces the lattice's rows
      // would steer onto a way that is not there, where the rule takes only the ways that lead somewhere).""")
rep("for (let d = 0; d < W && !o; d++) { const live = s.across[n * W + d] >= 0; if (d >= W0 ? live : live !== (plain.across[n * W0 + d] >= 0)) o = true }",
    "for (let d = 0; d < W && !o; d++) { const live = s.across[n * W + d] >= 0; if (d >= W0 ? live : !live || live !== (plain.across[n * W0 + d] >= 0)) o = true }")
open(p, 'w').write(s)
s = open(p).read()
rep("return s.across[n * W + d] >= 0 ? [0, 1, 2].map(i => s.unit[(n * W + d) * 3 + i] / 256.0001) : undefined }",
    "return s.across[n * W + d] >= 0 ? [0, 1, 2].map(i => s.unit[(s.extra ? n * W + d : d) * 3 + i] / 256.0001) : undefined }")
open(p, 'w').write(s)

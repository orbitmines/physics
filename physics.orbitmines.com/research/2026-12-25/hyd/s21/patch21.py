import sys
BS = '\\'; N = BS + 'n'
p = sys.argv[1]; s = open(p).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:90], s.count(a)); s = s.replace(a, b)
# A. rows of their own on every space where some point has a way that leads nowhere (the box's faces), not only on edited ones
rep("const noisy = ts.some(t => t.does === 'move' && t.steered) && s.D === 3, XS = noisy && s.extra",
    "const noisy = ts.some(t => t.does === 'move' && t.steered) && s.D === 3, XS = noisy && (!!s.extra || (() => { for (let r = 0; r < s.P * s.W; r++) if (s.across[r] < 0) return true; return false })())")
rep("    if (noisy && !s.extra) {", "    if (noisy && !XS) {")
rep("    let WT = 1, FROM = 1, TIE = 1\n", "    let WT = 1, FROM = 1, TIE = 1, XW0 = -1\n")
rep("""      // ON AN EDITED SPACE the ways of a point are not the lattice's everywhere: a point with joins, or with lattice ways parted,
      // has ways of its own.""", """      // ON AN EDITED SPACE the ways of a point are not the lattice's everywhere: a point with joins, or with lattice ways parted,
      // has ways of its own - and so has a point with a way that leads nowhere, on any space (the faces of the box: the lattice's
      // rows would steer onto a way that is not there).""")
rep("for (let d = 0; d < W && !o; d++) { const live = s.across[n * W + d] >= 0; if (d >= W0 ? live : live !== (plain.across[n * W0 + d] >= 0)) o = true }",
    "for (let d = 0; d < W && !o; d++) { const live = s.across[n * W + d] >= 0; if (d >= W0 ? live : !live || live !== (plain.across[n * W0 + d] >= 0)) o = true }")
rep("      const base = W0 + 1, R = base + own.length * W, rowOf", "      XW0 = W0\n      const base = W0 + 1, R = base + own.length * W, rowOf")
# a way's direction at a point: its own on an edited space, the lattice's otherwise - also where it leads nowhere (the rule steers by it)
rep("return s.across[n * W + d] >= 0 ? [0, 1, 2].map(i => s.unit[(n * W + d) * 3 + i] / 256.0001) : undefined }",
    "return !s.extra ? (d < W0 ? [0, 1, 2].map(i => plain.unit[d * 3 + i] / 256.0001) : undefined) : s.across[n * W + d] >= 0 ? [0, 1, 2].map(i => s.unit[(n * W + d) * 3 + i] / 256.0001) : undefined }")
rep("for (let e = 0; e < W; e++) { const v = dir(b + e); if (v) out.push([e, v]) } return out }",
    "for (let e = 0; e < W; e++) { const v = dir(b + e); if (v && s.across[n * W + e] >= 0) out.push([e, v]) } return out }")
# B. every way an own row's choice can reach, from a fine sweep of B round it - kept by the point's shape, so alike faces sweep once
rep("""      WT = into.reduce((a, x) => Math.max(a, x.length), 1)
      for (let row = 0; row < R; row++) for (let k = 0; k < STEER * 2; k++) tied[row * 2 * STEER + k]""",
"""      const swept = new Map<string, number[]>()
      for (let row = base; row < R; row++) { const v = dir(row), d = (row - base) % W; if (!v || Math.hypot(...v) < 1e-6) continue
        const cand = cands(row), key = `${v.map(x => x.toFixed(5))}|${cand.map(([e, w]) => `${e}:${w.map(x => x.toFixed(5))}`).join(',')}`
        let got = swept.get(key)
        if (!got) { const e1 = [0, 1, 2].map(i => basis[row * 6 + i]), e2 = [0, 1, 2].map(i => basis[row * 6 + 3 + i]), all = new Set<number>()
          for (const q of [1, -1]) for (let k = 0; k < 1440; k++) { const a = 2 * Math.PI * k / 1440, B = [0, 1, 2].map(i => Math.cos(a) * e1[i] + Math.sin(a) * e2[i]), c = cr(v, B).map(x => q * x)
            let best = -9, side = 0, pick = d
            for (const [e, w] of cand) { const over = w[0] * c[0] + w[1] * c[1] + w[2] * c[2], along = w[0] * v[0] + w[1] * v[1] + w[2] * v[2]
              if (e !== d && over > 0.0001 && (along > best + 0.001 || (along > best - 0.001 && over > side + 0.0001))) { best = along; side = over; pick = e } }
            if (pick !== d) for (const [e, w] of cand) { const over = w[0] * c[0] + w[1] * c[1] + w[2] * c[2], along = w[0] * v[0] + w[1] * v[1] + w[2] * v[2]
              if (e !== d && Math.abs(along - best) < 0.001 && Math.abs(over - side) < 0.0001) all.add(e) } }
          swept.set(key, got = [...all]) }
        into[row] = [...new Set([...into[row], ...got])].sort((a, b) => a - b) }
      WT = into.reduce((a, x) => Math.max(a, x.length), 1)
      for (let row = 0; row < R; row++) for (let k = 0; k < STEER * 2; k++) tied[row * 2 * STEER + k]""")
# C. the exact steering at own rows (noise(), below)
GH = "[[0, 0.6666666667], [1.7320508076, 0.1666666667], [-1.7320508076, 0.1666666667]]"
exact = r'''    // AT A ROW OF ITS OWN the steering over the noise is taken at Gauss-Hermite nodes of B over its mean and spread (3 along the ray,
    // 3 by 3 across it), and at each node the rule's own choice is made (Kernel.ts `steered`: the way most along the ray, with
    // c = q d x B on its side, ties split evenly, among the ways that lead somewhere) with its chance to turn, min(1, |B|). Where the
    // polarities beside are sharp every node is the mean: the rule itself.
    const GH3 = ''' + GH + r'''
    const exact = () => {
      const nm = (x: number) => x < 0 ? `(0 - ${-x})` : `${x}`, at = (w: number, s_: string, k: number) => k === 0 ? `(${s_} > 0.000001 ? real(${w}) : real(1))` : `(${s_} > 0.000001 ? real(${w}) : real(0))`
      const head = `sgp := sqrt(max(real(0), spread - px))\nsgq := sqrt(max(real(0), px / 2))\ne1x := steer_basis[dr * 6]\ne1y := steer_basis[dr * 6 + 1]\ne1z := steer_basis[dr * 6 + 2]\ne2x := steer_basis[dr * 6 + 3]\ne2y := steer_basis[dr * 6 + 4]\ne2z := steer_basis[dr * 6 + 5]\nArray.range(${2 * WT}).for(j => {\ntow[r * ${2 * WT} + j] = real(0)\n})\nbx_ := real(0)\nby_ := real(0)\nbz_ := real(0)\ntt := real(0)\nwab := real(0)\nnrm := real(0)\ncx := real(0)\ncy := real(0)\ncz := real(0)\nbest := real(0)\nside := real(0)\nnt := 0\nlx := real(0)\nly := real(0)\nlz := real(0)`
      const nodes: string[] = []
      GH3.forEach(([a, wa], ka) => GH3.forEach(([b, wb], kb) => {
        const one = (q: number) => { const T = `${q > 0 ? '' : `${WT} + `}`, test = (extra: string) => `e != d & over > 0.0001 & across[w] >= 0${extra}`, dot = (x: string) => `${unit('w', 'e', 0)} * ${x}x + ${unit('w', 'e', 1)} * ${x}y + ${unit('w', 'e', 2)} * ${x}z`
          return `cx = ${q > 0 ? '' : '0 - '}(vy * bz_ - vz * by_)\ncy = ${q > 0 ? '' : '0 - '}(vz * bx_ - vx * bz_)\ncz = ${q > 0 ? '' : '0 - '}(vx * by_ - vy * bx_)\nnrm = sqrt(cx * cx + cy * cy + cz * cz)\nif nrm > 0.000001 {\ncx = cx / nrm\ncy = cy / nrm\ncz = cz / nrm\nbest = real(-9)\nside = real(0)\nnt = 0
Array.range(W).for(e => {\nw := n * W + e\nover := ${dot('c')}\nalong := ${dot('v')}\nif ${test(' & (along > best + 0.001 | (along > best - 0.001 & over > side + 0.0001))')} {\nbest = along\nside = over\n}\n})
Array.range(W).for(e => {\nw := n * W + e\nover := ${dot('c')}\nalong := ${dot('v')}\nif ${test(' & max(along - best, best - along) < 0.001 & max(over - side, side - over) < 0.0001')} {\nnt = nt + 1\n}\n})
if nt > 0 {\nArray.range(W).for(e => {\nw := n * W + e\nover := ${dot('c')}\nalong := ${dot('v')}\nif ${test(' & max(along - best, best - along) < 0.001 & max(over - side, side - over) < 0.0001')} {\njs := steer_into[dr * W + e]\nif js >= 0 {\ntow[r * ${2 * WT} + ${T}js] = tow[r * ${2 * WT} + ${T}js] + wab * tt / real(nt)\n${q > 0 ? 'sp_ = sp_' : 'sm_ = sm_'} + wab * tt / real(nt)\n}\n}\n})\n}\n}` }
        nodes.push(`wab = ${at(wa, 'sgq', ka)} * ${at(wb, 'sgq', kb)}\nif wab > 0 {\nbx_ = mx + sgq * (${nm(a)} * e1x + ${nm(b)} * e2x)\nby_ = my + sgq * (${nm(a)} * e1y + ${nm(b)} * e2y)\nbz_ = mz + sgq * (${nm(a)} * e1z + ${nm(b)} * e2z)\ntt = real(0)\n${GH3.map(([x, w], k) => `lx = bx_ + sgp * ${nm(x)} * vx\nly = by_ + sgp * ${nm(x)} * vy\nlz = bz_ + sgp * ${nm(x)} * vz\ntt = tt + ${at(w, 'sgp', k)} * min(real(1), sqrt(lx * lx + ly * ly + lz * lz))`).join('\n')}\n${one(1)}\n${one(-1)}\n}`)
      }))
      return `${head}\n${nodes.join('\n')}`
    }
'''
rep("    const noise = (sign: (f: string, of: string) => string) =>", exact + "    const noise = (sign: (f: string, of: string) => string) =>")
i = s.index("sg := sqrt(max(real(0.000001), spread / 3))")
j = s.index(N + "stp[r] = sp_" + N + "stm[r] = sm_", i)
old = s[i:j]
old2 = old.replace("sp_ := real(0)" + N + "sm_ := real(0)", "sp_ = real(0)" + N + "sm_ = real(0)")
assert old2 != old
s = s[:i] + "sp_ := real(0)" + N + "sm_ := real(0)" + N + "${XS ? `if dr > ${XW0} {" + N + "${exact()}" + N + "} else {" + N + "` : ''}" + old2 + "${XS ? '" + N + "}' : ''}" + s[j:]
open(p, 'w').write(s)

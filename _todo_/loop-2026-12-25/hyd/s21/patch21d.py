import sys
p = sys.argv[1]; s = open(p).read()
i = s.index("    const exact = () => {"); j = s.index("    const noise = (sign", i)
new = r'''    const exact = () => {
      // the nodes as loops over a table (`steer_gh`: 5 across, then 3 along), not written out: a kernel is read up to 100,000 characters
      const at = (k: string, s_: string) => `(${s_} > 0.000001 ? steer_gh[${k} * 2 + 1] : (${k} == 0 ? real(1) : real(0)))`
      const dot = (x: string) => `${unit('w', 'e', 0)} * ${x}x + ${unit('w', 'e', 1)} * ${x}y + ${unit('w', 'e', 2)} * ${x}z`
      const tie = `e != d & over > 0.0001 & across[w] >= 0 & max(along - best, best - along) < 0.001 & max(over - side, side - over) < 0.0001`
      return `sgp := sqrt(max(real(0), spread - px))\nsgq := sqrt(max(real(0), px / 2))\ne1x := steer_basis[dr * 6]\ne1y := steer_basis[dr * 6 + 1]\ne1z := steer_basis[dr * 6 + 2]\ne2x := steer_basis[dr * 6 + 3]\ne2y := steer_basis[dr * 6 + 4]\ne2z := steer_basis[dr * 6 + 5]
Array.range(${2 * WT}).for(j => {\ntow[r * ${TW} + j] = real(0)\n})\nsp_ = real(0)\nsm_ = real(0)\nbx_ := real(0)\nby_ := real(0)\nbz_ := real(0)\ntt := real(0)\nwab := real(0)\nnrm := real(0)\ncx := real(0)\ncy := real(0)\ncz := real(0)\nbest := real(0)\nside := real(0)\nnt := 0\nlx := real(0)\nly := real(0)\nlz := real(0)\nqs := real(0)
Array.range(5).for(ia => {\nArray.range(5).for(ib => {\nwab = ${at('ia', 'sgq')} * ${at('ib', 'sgq')}\nif wab > 0 {
bx_ = mx + sgq * (steer_gh[ia * 2] * e1x + steer_gh[ib * 2] * e2x)\nby_ = my + sgq * (steer_gh[ia * 2] * e1y + steer_gh[ib * 2] * e2y)\nbz_ = mz + sgq * (steer_gh[ia * 2] * e1z + steer_gh[ib * 2] * e2z)\ntt = real(0)
Array.range(3).for(il => {\nlx = bx_ + sgp * steer_gh[10 + il * 2] * vx\nly = by_ + sgp * steer_gh[10 + il * 2] * vy\nlz = bz_ + sgp * steer_gh[10 + il * 2] * vz\ntt = tt + (sgp > 0.000001 ? steer_gh[10 + il * 2 + 1] : (il == 0 ? real(1) : real(0))) * min(real(1), sqrt(lx * lx + ly * ly + lz * lz))\n})
Array.range(2).for(iq => {\nqs = iq == 0 ? real(1) : real(-1)\ncx = qs * (vy * bz_ - vz * by_)\ncy = qs * (vz * bx_ - vx * bz_)\ncz = qs * (vx * by_ - vy * bx_)\nnrm = sqrt(cx * cx + cy * cy + cz * cz)\nif nrm > 0.000001 {\ncx = cx / nrm\ncy = cy / nrm\ncz = cz / nrm\nbest = real(-9)\nside = real(0)\nnt = 0
Array.range(W).for(e => {\nw := n * W + e\nover := ${dot('c')}\nalong := ${dot('v')}\nif e != d & over > 0.0001 & across[w] >= 0 & (along > best + 0.001 | (along > best - 0.001 & over > side + 0.0001)) {\nbest = along\nside = over\n}\n})
Array.range(W).for(e => {\nw := n * W + e\nover := ${dot('c')}\nalong := ${dot('v')}\nif ${tie} {\nnt = nt + 1\n}\n})
if nt > 0 {\nArray.range(W).for(e => {\nw := n * W + e\nover := ${dot('c')}\nalong := ${dot('v')}\nif ${tie} {\njs := steer_into[dr * W + e]\nif js >= 0 {\ntow[r * ${TW} + iq * ${WT} + js] = tow[r * ${TW} + iq * ${WT} + js] + wab * tt / real(nt)\nif iq == 0 {\nsp_ = sp_ + wab * tt / real(nt)\n} else {\nsm_ = sm_ + wab * tt / real(nt)\n}\n}\n}\n})\n}\n}\n})\n}\n})\n})\nstp[r] = sp_\nstm[r] = sm_`
    }
'''
s = s[:i] + new + s[j:]
a = "Object.assign(this.extra, { steer_to: to, steer_basis: basis, steer_cs: cs, steer_slot: slot, steer_from: list, steer_into: back, steer_of: rowOf })"
assert s.count(a) == 1
s = s.replace(a, "Object.assign(this.extra, { steer_to: to, steer_basis: basis, steer_cs: cs, steer_slot: slot, steer_from: list, steer_into: back, steer_of: rowOf, steer_gh: new Float32Array([...GH5, ...GH3].flat()) })")
open(p, 'w').write(s)

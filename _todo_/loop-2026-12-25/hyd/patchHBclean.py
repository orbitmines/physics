import sys
kp, fp = sys.argv[1], sys.argv[2]
s=open(kp).read()
a="    out.push(K(`${name}_done`, 'rays', `if gave[r] > 0 {\\nactive[r] = 1\\ngave[r] = 0\\n${polar ?"
assert a in s, 'kernel done'
hand=r'''    // HAND-BACK (the user, 2026-12-25, "Yes, try it in the rules"): a point that makes rays and has closed ways (ways joined on past
    // the lattice's WAYS) also lights its own dark closed and lattice ways in pairs, a closed way's + with a lattice way's −, as many
    // as the fewer of them, which ones on a coin (a start drawn at the point, then in order round it). A pair adds up to nothing, as
    // a line's does. Read off the tick as it stood; each ray writes only itself. Where no way is joined there is no closed way.
    if (polar) out.push(K(`${name}_hand`, 'rays', `n := quotient(r, W)\nd := r - n * W\nif made_at[n] == tick + 1 & there[n] == 1 & active[r] == 0 & across[r] >= 0 {\njd := 0\nld := 0\nordn := 0\nArray.range(W).for(e => {\nwx := n * W + e\nif active[wx] == 0 & across[wx] >= 0 {\nif e >= WAYS {\njd = jd + 1\nif e < d & d >= WAYS {\nordn = ordn + 1\n}\n} else {\nld = ld + 1\nif e < d & d < WAYS {\nordn = ordn + 1\n}\n}\n}\n})\nhk := min(jd, ld)\nif hk > 0 {\ncnt := d >= WAYS ? jd : ld\nst := (d >= WAYS ? rnd(${(i + 1) * 16 + 9}, n) : rnd(${(i + 1) * 16 + 10}, n)) % cnt\nif (ordn - st + cnt) % cnt < hk {\ngave[r] = gave[r] + 1\n${paired.map(f => `put_${f}[r] = put_${f}[r] + (d >= WAYS ? 1 : -1)`).join('\n')}\n}\n}\n}`))
'''
s=s.replace(a,hand+a,1); open(kp,'w').write(s)

s=open(fp).read()
a="    this.tables = ts; this.species = every.map((kind, i) => ({ name: `f${i}`, kind }))\n"
assert a in s, 'field species'
s=s.replace(a,a+r'''    // HAND-BACK (Kernel.ts lights_around): only where ways are joined on past the lattice's, and rays carry a polarity. JW, LW: the
    // most closed and lattice ways a point with closed ways has.
    const HB = !!s.extra && s.WAYS < s.W && every.some(k => (k.polarity ?? 0) !== 0) && ts.some(t => t.does === 'around')
    let JW = 0, LW = 0
    if (HB) for (let n = 0; n < s.P; n++) { let j = 0, l = 0; for (let d = 0; d < s.W; d++) if (s.across[n * s.W + d] >= 0) { if (d >= s.WAYS) j++; else l++ } if (j) { JW = Math.max(JW, j); LW = Math.max(LW, l) } }
''',1)
a="['gain', P * W], ['fd', P * 4],"
assert a in s, 'lists'
s=s.replace(a,"['gain', P * W], ['fd', P * 4], ...(HB ? [['hgain', P * W], ['hsj', P], ['hsl', P]] as [string, number][] : []),",1)
a="\\n}\\n})`.replace('made_at_[n]', 'wdark[n]') })"
assert a in s, 'gain end'
own=r'''\n}\n})${HB ? `\nhsj[n] = real(0)\nhsl[n] = real(0)\nhasj := 0\nArray.range(W).for(d => {\nif d >= ${s.WAYS} & across[n * W + d] >= 0 {\nhasj = 1\n}\n})\nif there[n] == 1 & made > 0.000001 & hasj == 1 {\n${[...Array(JW + 1).keys()].map(k => `pj${k} := real(${k ? 0 : 1})`).join('\n')}\n${[...Array(LW + 1).keys()].map(k => `pl${k} := real(${k ? 0 : 1})`).join('\n')}\nej := real(0)\nel := real(0)
Array.range(W).for(d => {\nr := n * W + d\nif across[r] >= 0 {\nc := max(real(0), 1 - ${G('r')})\nif d >= ${s.WAYS} {\nej = ej + c\n${[...Array(JW).keys()].reverse().map(k => `pj${k + 1} = pj${k + 1} * (1 - c) + pj${k} * c`).join('\n')}\npj0 = pj0 * (1 - c)\n} else {\nel = el + c\n${[...Array(LW).keys()].reverse().map(k => `pl${k + 1} = pl${k + 1} * (1 - c) + pl${k} * c`).join('\n')}\npl0 = pl0 * (1 - c)\n}\n}\n})
emin := ${[...Array(Math.min(JW, LW)).keys()].map(k => `(${[...Array(JW - k).keys()].map(a => `pj${a + k + 1}`).join(' + ')}) * (${[...Array(LW - k).keys()].map(a => `pl${a + k + 1}`).join(' + ')})`).join(' + ') || 'real(0)'}\nhsj[n] = ej > 0.000001 ? emin / ej : real(0)\nhsl[n] = el > 0.000001 ? emin / el : real(0)\n}` : ''}`.replace('made_at_[n]', 'wdark[n]') })
        // HAND-BACK: a point making rays lights its own dark ways too, a closed way's + for a lattice way's −, as many as the fewer:
        // of k = min(closed dark, lattice dark), each closed way is one with chance E[k] / E[closed dark], each lattice way E[k] / E[lattice dark].
        if (HB) kernels.push({ name: `${name}_hand`, over: 'rays', rule: t.rule, text: `n := quotient(r, W)\nd := r - n * W\nmk := wdark[n]\nif there[n] == 1 & mk > 0.000001 & across[r] >= 0 {\nc := max(real(0), 1 - ${G('r')})\nhs := d >= ${s.WAYS} ? hsj[n] : 0 - hsl[n]\ngain[r] = gain[r] + mk * c * max(hs, 0 - hs)\nhgain[r] = hgain[r] + mk * c * hs\n}` })'''
s=s.replace(a,own,1)
a="text: `if gain[r] > 0 {\\nroom := max(real(0), 1 - ${L('r')})\\ngot := min(room, gain[r])\\n${(made.length ? made : [{ i: 0 }]).map(({ i }) => `f${i}[r] = f${i}[r] + got * ${num(share)}`).join('\\n')}\\ngain[r] = real(0)\\n}` })"
assert a in s, 'main around'
s=s.replace(a,"text: `if gain[r] > 0 {\\nroom := max(real(0), 1 - ${L('r')})\\ngot := min(room, gain[r])\\n${HB ? 'hb := max(real(-1), min(real(1), hgain[r] / gain[r]))\\n' : ''}${(made.length ? made : [{ i: 0 }]).map(({ i }) => `f${i}[r] = f${i}[r] + got * ${num(share)}${HB && made.length === 2 ? ` * (1 ${(every[i].polarity ?? 0) > 0 ? '+' : '-'} hb)` : ''}`).join('\\n')}\\ngain[r] = real(0)${HB ? '\\nhgain[r] = real(0)' : ''}\\n}` })",1)
open(fp,'w').write(s)

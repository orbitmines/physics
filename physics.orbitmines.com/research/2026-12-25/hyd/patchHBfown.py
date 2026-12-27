import sys
p=sys.argv[1]; s=open(p).read()
a="    let JL = 0, LL = 0\n"
assert a in s
s=s.replace(a,"    const HBOWN = HB && (globalThis as any).process?.env?.HBR === 'own'\n    let JL = 0, LL = 0, JW = 0, LW = 0\n    if (HBOWN) for (let n = 0; n < s.P; n++) { let j = 0, l = 0; for (let d = 0; d < s.W; d++) if (s.across[n * s.W + d] >= 0) { if (d >= s.WAYS) j++; else l++ } if (j) { JW = Math.max(JW, j); LW = Math.max(LW, l) } }\n",1)
# disable line sort when own: wrap HB uses in gain kernel dp with HB && !HBOWN
a="${HB ? `${[...Array(JL + 1).keys()]"
assert a in s; s=s.replace(a,"${HB && !HBOWN ? `${[...Array(JL + 1).keys()]",1)
a="}${HB ? `\\nif q >= 0 & o >= 0 & (d >= ${s.WAYS} ? 1 : 0)"
assert a in s; s=s.replace(a,"}${HB && !HBOWN ? `\\nif q >= 0 & o >= 0 & (d >= ${s.WAYS} ? 1 : 0)",1)
# own: after second loop of gain kernel
a="\\n}\\n})`.replace('made_at_[n]', 'wdark[n]')"
assert a in s
own=r'''\n}\n})${HBOWN ? `\nif there[n] == 1 & made > 0.000001 {\n${[...Array(JW + 1).keys()].map(k => `pj${k} := real(${k ? 0 : 1})`).join('\n')}\n${[...Array(LW + 1).keys()].map(k => `pl${k} := real(${k ? 0 : 1})`).join('\n')}\nej := real(0)\nel := real(0)
Array.range(W).for(d => {\nr := n * W + d\nif across[r] >= 0 {\nc := max(real(0), 1 - ${G('r')})\nif d >= ${s.WAYS} {\nej = ej + c\n${[...Array(JW).keys()].reverse().map(k => `pj${k + 1} = pj${k + 1} * (1 - c) + pj${k} * c`).join('\n')}\npj0 = pj0 * (1 - c)\n} else {\nel = el + c\n${[...Array(LW).keys()].reverse().map(k => `pl${k + 1} = pl${k + 1} * (1 - c) + pl${k} * c`).join('\n')}\npl0 = pl0 * (1 - c)\n}\n}\n})
emin := ${[...Array(Math.min(JW, LW)).keys()].map(k => `(${[...Array(JW - k).keys()].map(a => `pj${a + k + 1}`).join(' + ')}) * (${[...Array(LW - k).keys()].map(a => `pl${a + k + 1}`).join(' + ')})`).join(' + ') || 'real(0)'}\nsj := ej > 0.000001 ? emin / ej : real(0)\nsl := el > 0.000001 ? emin / el : real(0)
Array.range(W).for(d => {\nr := n * W + d\nif across[r] >= 0 {\nc := max(real(0), 1 - ${G('r')})\nhs := d >= ${s.WAYS} ? sj : 0 - sl\nhm := made * c * max(hs, 0 - hs)\ngain[r] = gain[r] + hm\nhgain[r] = hgain[r] + made * c * hs\n}\n})\n}` : ''}`.replace('made_at_[n]', 'wdark[n]')'''
s=s.replace(a,own,1)
open(p,'w').write(s)

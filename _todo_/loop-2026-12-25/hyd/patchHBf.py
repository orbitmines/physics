import sys
p=sys.argv[1]; s=open(p).read()
# list
old="['gain', P * W], ['fd', P * 4],"
assert old in s; s=s.replace(old,"['gain', P * W], ['fd', P * 4], ...(HB ? [['hgain', P * W]] as [string, number][] : []),",1)
# HB flag: after noisy line
old="    this.tables = ts; this.species = every.map((kind, i) => ({ name: `f${i}`, kind }))\n"
assert old in s
new=old+r'''    // HAND-BACK (Kernel.ts lights_around): only where ways are joined on past the lattice's, and rays carry a polarity. JL, LL: the
    // most closed and lattice lines a point has, for the counts a creation makes there.
    const HB = !!s.extra && s.WAYS < s.W && every.some(k => (k.polarity ?? 0) !== 0) && ts.some(t => t.does === 'around')
    let JL = 0, LL = 0
    if (HB) for (let n = 0; n < s.P; n++) { let j = 0, l = 0; for (let d = 0; d < s.W; d++) { const r = n * s.W + d, b = s.opposite[r]; if (r < b && s.across[r] >= 0 && s.across[b] >= 0 && (d >= s.WAYS) === (b - n * s.W >= s.WAYS)) { if (d >= s.WAYS) j++; else l++ } } JL = Math.max(JL, j); LL = Math.max(LL, l) }
'''
s=s.replace(old,new,1)
# gain kernel: insert DP between made and second loop
old="made := there[n] == 1 ? max(real(0), all - none) : real(0)\\nmade_at_[n] = made\n"
assert old in s
dp=r'''${HB ? `${[...Array(JL + 1).keys()].map(k => `pj${k} := real(${k ? 0 : 1})`).join('\n')}\n${[...Array(LL + 1).keys()].map(k => `pl${k} := real(${k ? 0 : 1})`).join('\n')}\nej := real(0)\nel := real(0)
Array.range(W).for(d => {\nr := n * W + d\nb := opposite[r]\nif r < b & there[n] == 1 {\nq := across[r]\no := across[b]\nif q >= 0 & o >= 0 & (d >= ${s.WAYS} ? 1 : 0) == (b - n * W >= ${s.WAYS} ? 1 : 0) {\ndl := (1 - ${G('r')}) * (1 - ${G('b')})\nt1 := 1 - ${G('opposite[q]')}\nt2 := 1 - ${G('opposite[o]')}\nrest := 1 - dl * (1 - t1 * t2)\np := rest > 0.000001 ? all / rest * dl * t1 * t2 : real(0)\nc := made > 0.000001 ? min(real(1), p / made) : real(0)
if d >= ${s.WAYS} {\nej = ej + c\n${[...Array(JL).keys()].reverse().map(k => `pj${k + 1} = pj${k + 1} * (1 - c) + pj${k} * c`).join('\n')}\npj0 = pj0 * (1 - c)\n} else {\nel = el + c\n${[...Array(LL).keys()].reverse().map(k => `pl${k + 1} = pl${k + 1} * (1 - c) + pl${k} * c`).join('\n')}\npl0 = pl0 * (1 - c)\n}\n}\n}\n})
emin := ${[...Array(Math.min(JL, LL)).keys()].map(k => `(${[...Array(JL - k).keys()].map(a => `pj${a + k + 1}`).join(' + ')}) * (${[...Array(LL - k).keys()].map(a => `pl${a + k + 1}`).join(' + ')})`).join(' + ') || 'real(0)'}\nsj := ej > 0.000001 ? emin / ej : real(0)\nsl := el > 0.000001 ? emin / el : real(0)\n` : ''}'''
s=s.replace(old,old+dp,1)
old="if q >= 0 {\\ngain[opposite[q]] = gain[opposite[q]] + p\\n}\\nif o >= 0 {\\ngain[opposite[o]] = gain[opposite[o]] + p\\n}\\n}\\n})`.replace('made_at_[n]', 'wdark[n]')"
assert old in s
s=s.replace(old,"if q >= 0 {\\ngain[opposite[q]] = gain[opposite[q]] + p\\n}\\nif o >= 0 {\\ngain[opposite[o]] = gain[opposite[o]] + p\\n}${HB ? `\\nif q >= 0 & o >= 0 & (d >= ${s.WAYS} ? 1 : 0) == (b - n * W >= ${s.WAYS} ? 1 : 0) {\\nhs := d >= ${s.WAYS} ? sj : 0 - sl\\nhgain[opposite[q]] = hgain[opposite[q]] + p * hs\\nhgain[opposite[o]] = hgain[opposite[o]] + p * hs\\n}` : ''}\\n}\\n})`.replace('made_at_[n]', 'wdark[n]')",1)
old="text: `if gain[r] > 0 {\\nroom := max(real(0), 1 - ${L('r')})\\ngot := min(room, gain[r])\\n${(made.length ? made : [{ i: 0 }]).map(({ i }) => `f${i}[r] = f${i}[r] + got * ${num(share)}`).join('\\n')}\\ngain[r] = real(0)\\n}` })"
assert old in s
s=s.replace(old,"text: `if gain[r] > 0 {\\nroom := max(real(0), 1 - ${L('r')})\\ngot := min(room, gain[r])\\n${HB ? 'hb := max(real(-1), min(real(1), hgain[r] / gain[r]))\\n' : ''}${(made.length ? made : [{ i: 0 }]).map(({ i }) => `f${i}[r] = f${i}[r] + got * ${num(share)}${HB && made.length === 2 ? ` * (1 ${(every[i].polarity ?? 0) > 0 ? '+' : '-'} hb)` : ''}`).join('\\n')}\\ngain[r] = real(0)${HB ? '\\nhgain[r] = real(0)' : ''}\\n}` })",1)
open(p,'w').write(s)

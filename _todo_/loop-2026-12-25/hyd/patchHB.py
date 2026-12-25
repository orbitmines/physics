import sys
p=sys.argv[1]; s=open(p).read()
old="    const pair = paired.map(f => `\\nput_${f}[opposite[q]] = put_${f}[opposite[q]] + (rnd(${salt(f, 0)}, min(r, b)) % 2 == 0 ? 1 : -1) * (r < b ? 1 : -1)`).join('')\n"
assert old in s
new=old+r'''    // HAND-BACK (the user, 2026-12-25: "Yes, try it in the rules"). At a point with closed lines (ways joined on, past the lattice's
    // WAYS) and lattice lines both dark and lit whole, a pair made there is a closed line's ray and a lattice line's: as many closed
    // lines as lattice lines, which ones on a coin, give + to both rays of the closed one and − to both of the lattice one. The
    // sum is nought as before, and on a space with no joins there is no closed line, so nothing changes.
    const whole = `q >= 0 & o >= 0 & r != b`, kind = `(d >= WAYS ? 1 : 0) == (b - n * W >= WAYS ? 1 : 0)`
    const hcount = !polar ? '' : `\njl := 0\nll := 0\nArray.range(W).for(d => {\nr := n * W + d\nb := opposite[r]\nif r < b & active[r] == 0 & active[b] == 0 {\nq := across[r]\no := across[b]\nif ${whole} & ${kind} {\nif there[quotient(q, W)] == 1 & there[quotient(o, W)] == 1 {\nif d >= WAYS {\njl = jl + 1\n} else {\nll = ll + 1\n}\n}\n}\n}\n})\nhk := min(jl, ll)\noj := jl > 0 ? rnd(${(i + 1) * 16 + 9}, n) % max(jl, 1) : 0\nol := ll > 0 ? rnd(${(i + 1) * 16 + 10}, n) % max(ll, 1) : 0\nij := 0\nil := 0`
    const hpair = !polar ? pair : `\no := across[b]\nhw := 0\nif hk > 0 & ${whole} & ${kind} {\nif there[quotient(o, W)] == 1 {\nhw = 1\n}\n}\nif hw == 0 {${pair}\n}\nif hw == 1 & r < b {\nsg := (rnd(${salt('polarity', 0)}, min(r, b)) % 2 == 0 ? 1 : -1)\nsl := 0\nif d >= WAYS {\nif (ij - oj + jl) % max(jl, 1) < hk {\nsl = 1\n}\nij = ij + 1\n} else {\nif (il - ol + ll) % max(ll, 1) < hk {\nsl = -1\n}\nil = il + 1\n}\n${paired.map(f => `put_${f}[opposite[q]] = put_${f}[opposite[q]] + (sl != 0 ? sl : sg)\nput_${f}[opposite[o]] = put_${f}[opposite[o]] + (sl != 0 ? sl : 0 - sg)`).join('\n')}\n}`
'''
s=s.replace(old,new,1)
o2="if ok == 1 & any == 1 {\\nArray.range(W).for(d => {\\nr := n * W + d\\nb := opposite[r]\\nif active[r] == 0 & active[b] == 0 {\\nq := across[r]\\nif q >= 0 & there[quotient(q, W)] == 1 {\\ngave[opposite[q]] = gave[opposite[q]] + 1${pair}"
assert o2 in s
s=s.replace(o2,"if ok == 1 & any == 1 {${hcount}\\nArray.range(W).for(d => {\\nr := n * W + d\\nb := opposite[r]\\nif active[r] == 0 & active[b] == 0 {\\nq := across[r]\\nif q >= 0 & there[quotient(q, W)] == 1 {\\ngave[opposite[q]] = gave[opposite[q]] + 1${hpair}",1)
open(p,'w').write(s)

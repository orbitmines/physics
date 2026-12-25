import sys
p=sys.argv[1]; s=open(p).read()
a="const HBOFF = !!(globalThis as any).process?.env?.NOHB, hcount"
assert a in s
s=s.replace(a,"const HBOWN = (globalThis as any).process?.env?.HBR === 'own', HBOFF = !!(globalThis as any).process?.env?.NOHB || HBOWN, hcount",1)
a="    const hpair = !polar || HBOFF ? pair :"
assert a in s
own=r'''    // HAND-BACK, the other reading: a creation at a point with closed ways also lights the point's own dark ways in pairs, a closed
    // way's + with a lattice way's −, as many as the fewer of them, which ones on a coin.
    const hown = !polar || !HBOWN ? '' : `\njd := 0\nld := 0\nArray.range(W).for(d => {\nr := n * W + d\nif active[r] == 0 & across[r] >= 0 {\nif d >= WAYS {\njd = jd + 1\n} else {\nld = ld + 1\n}\n}\n})\nhk2 := min(jd, ld)\nif hk2 > 0 {\noj2 := rnd(${(i + 1) * 16 + 9}, n) % max(jd, 1)\nol2 := rnd(${(i + 1) * 16 + 10}, n) % max(ld, 1)\nij2 := 0\nil2 := 0\nArray.range(W).for(d => {\nr := n * W + d\nif active[r] == 0 & across[r] >= 0 {\nif d >= WAYS {\nif (ij2 - oj2 + jd) % max(jd, 1) < hk2 {\ngave[r] = gave[r] + 1\n${paired.map(f => `put_${f}[r] = put_${f}[r] + 1`).join('\n')}\n}\nij2 = ij2 + 1\n} else {\nif (il2 - ol2 + ld) % max(ld, 1) < hk2 {\ngave[r] = gave[r] + 1\n${paired.map(f => `put_${f}[r] = put_${f}[r] - 1`).join('\n')}\n}\nil2 = il2 + 1\n}\n}\n})\n}`
'''
s=s.replace(a,own+a,1)
a="gave[opposite[q]] = gave[opposite[q]] + 1${hpair}\\n}\\n}\\n})\\n${l.out"
assert a in s
s=s.replace(a,"gave[opposite[q]] = gave[opposite[q]] + 1${hpair}\\n}\\n}\\n})${hown}\\n${l.out",1)
open(p,'w').write(s)

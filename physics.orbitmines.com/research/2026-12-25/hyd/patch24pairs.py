import sys
p = sys.argv[1]; s = open(p).read()
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, (old[:60], s.count(old))
    s = s.replace(old, new)
rep("  constructor(world: World, sent = false) {",
    "  constructor(world: World, sent = false, given: { pairs?: boolean } = {}) {")
rep("['held', P * W],", "['held', P * W], ...(given.pairs ? PAIRS.map((k): [string, number] => [`pair_${k}`, P * W]) : []),")
old_table = "        const table = (f: (x: number, y: number) => number) => terms(X.flatMap((x, i) => Y.map((y, j): [number, string] => [f(i, j), `${x} * ${y}`])))"
new_table = r'''        // WHAT IS GIVEN OF THE PAIRS ACROSS AN EDGE (`pairs`). The table above takes the two ends of an edge as independent. Where
        // they are not, the measured correlation of the two ends can be given (Dynamics.ts): pair_ab[r] is the correlation
        // coefficient of a + ray of charge a on r's end and a + ray of charge b on the far end, counted on the rays (m, z, p for
        // charge -1, 0, +1). The joint of the two ends is then the product plus that covariance, with the marginals kept: + with +
        // gains it, what a row or a column gains is taken from its dark, and dark with dark gets the rest back. `lam` scales it back
        // where a term would fall below nought. Nothing given (all nought) is the table as it was, to the bit.
        const pk = given.pairs === true, cls = (k: number) => C3[(every[k].charge ?? 0) + 1], pos = (k: number) => (every[k].polarity ?? 0) > 0
        const pairT = (x: string, i: number, y: string, j: number) => {
          if (!pk) return `${x} * ${y}`
          const pi = i > 0 && pos(K1[i - 1]), pj = j > 0 && pos(K1[j - 1])
          return pi && pj ? `${x} * ${y} * (1 + lam * kx_${cls(K1[i - 1])}${cls(K1[j - 1])})` : pi && j === 0 ? `${x} * (${y} - lam * R${cls(K1[i - 1])})`
            : i === 0 && pj ? `(${x} - lam * C${cls(K1[j - 1])}) * ${y}` : i === 0 && j === 0 ? `(${x} * ${y} + lam * (${C3.map(c => `A${c} * R${c}`).join(' + ')}))` : `${x} * ${y}` }
        const pairs = !pk ? '' : [
          ...C3.flatMap(c => [`A${c} := ${['real(0)', ...K1.filter(k => pos(k) && cls(k) === c).map(k => `a${k}`)].join(' + ')}`, `B${c} := ${['real(0)', ...K1.filter(k => pos(k) && cls(k) === c).map(k => `b${k}`)].join(' + ')}`]),
          ...C3.flatMap(a => C3.map(b => `kx_${a}${b} := A${a} * B${b} > real(0.000000001) ? pair_${pairKey(a, b)}[r] * sqrt(A${a} * (1 - A${a}) * B${b} * (1 - B${b})) / (A${a} * B${b}) : real(0)`)),
          ...C3.flatMap(c => [`R${c} := ${C3.map(d => `B${d} * kx_${c}${d}`).join(' + ')}`, `C${c} := ${C3.map(d => `A${d} * kx_${d}${c}`).join(' + ')}`]),
          'lam := real(1)',
          ...C3.flatMap(c => [`if R${c} > 0 & R${c} * lam > db {\nlam = db / R${c}\n}`, `if C${c} > 0 & C${c} * lam > da {\nlam = da / C${c}\n}`]),
          `ex := ${C3.map(c => `A${c} * R${c}`).join(' + ')}`, 'if ex < 0 & 0 - ex * lam > da * db {\nlam = da * db / (0 - ex)\n}', ''].join('\n')
        const table = (f: (x: number, y: number) => number) => terms(X.flatMap((x, i) => Y.map((y, j): [number, string] => [f(i, j), pairT(x, i, y, j)])))'''
rep(old_table, new_table)
old_da = "da := max(real(0), 1 - (${K1.map(i => `a${i}`).join(' + ')}))\\ndb := max(real(0), 1 - (${K1.map(i => `b${i}`).join(' + ')}))\n"
rep(old_da, old_da + "${pairs}")
# constants at module level: before the class
i = s.index("export class Field")
s = s[:i] + "/** The charges a pair across an edge is given by (`pairs`): -1, 0, +1, and the six unordered pairs of them. */\nconst C3 = ['m', 'z', 'p'], pairKey = (a: string, b: string) => C3.indexOf(a) <= C3.indexOf(b) ? a + b : b + a, PAIRS = ['mm', 'mz', 'mp', 'zz', 'zp', 'pp']\n\n" + s[i:]
open(p, 'w').write(s)

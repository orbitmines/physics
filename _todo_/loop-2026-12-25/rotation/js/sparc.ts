// SPARC at its own freedoms (Galaxies.ts v0: Υ disc .5, bulge .7, catalogue distance and inclination; nothing fitted), every usable
// radius, rms dex, for a law g = gN·ν(gN/a0); a0 the rules' (Sky.ts LAW). Also the Solar-System residual (g - gN)/a0 at y = 6e5.
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/rot-wt/physics.orbitmines.com'
const { SPARC } = await import(W0 + '/session/catalogues/sparc.ts'), { LAW } = await import(W0 + '/session/Sky.ts')
const { curves: T, galaxies: S, names } = SPARC, KPC = 3.0856775814913673e19, a0 = process.env.A0 ? +process.env.A0 * KPC / 1e6 : (LAW.a0 ?? 0)
const usable = (g: number) => S.Q[g] < 3 && S.Inc[g] >= 30
const vbar = (i: number) => Math.sqrt(Math.max(0, T.Vgas[i] * Math.abs(T.Vgas[i]) + .5 * T.Vdisk[i] * Math.abs(T.Vdisk[i]) + .7 * T.Vbul[i] * Math.abs(T.Vbul[i])))
// q of the closing q^2 = x(1 - q), x = gN/a0
const q = (x: number) => (-x + Math.sqrt(x * x + 4 * x)) / 2
export const LAWS: Record<string, (y: number) => number> = {
  newton: () => 1,
  'closing g=gN+a0 q (MOND simple)': y => 1 + q(y) / y,
  'blocked g=gN+a0 q(1-q)': y => 1 + q(y) * (1 - q(y)) / y,
  'blocked g=gN+a0 q(1-q)^2': y => 1 + q(y) * (1 - q(y)) ** 2 / y,
  'RAR (McGaugh, comparison only)': y => 1 / (1 - Math.exp(-Math.sqrt(y))),
}
const extra = (process.env.LAW ?? '').trim()
if (extra) LAWS['given'] = new Function('y', 'q', `return ${extra}`).bind(null) as any
for (const [name, nu] of Object.entries(LAWS)) {
  let s = 0, m = 0, sOut = 0, mOut = 0
  names.forEach((_: string, g: number) => { if (!usable(g)) return; const rs: number[] = []; T.galaxy.forEach((gg: number, i: number) => { if (gg === g && T.R[i] > 0 && T.Vobs[i] > 0) rs.push(i) })
    rs.forEach((i, k) => { const vb = vbar(i), R = T.R[i], gN = vb * vb / R, y = gN / a0; const v = gN > 0 ? Math.sqrt(gN * (name === 'given' ? (LAWS.given as any)(y, q(y)) : nu(y)) * R) : 0; if (v > 0) { const e = Math.log10(v / T.Vobs[i]) ** 2; s += e; m++; if (k >= rs.length - 3) { sOut += e; mOut++ } } }) })
  const y = 6e5, res = (name === 'given' ? (LAWS.given as any)(y, q(y)) - 1 : nu(y) - 1) * y
  console.log(`${name.padEnd(36)} rms ${Math.sqrt(s / m).toFixed(3)} dex (outer 3: ${Math.sqrt(sOut / mOut).toFixed(3)}), radii ${m}, Solar residual ${res.toExponential(2)} a0, at y=1 nu ${(name === 'given' ? (LAWS.given as any)(1, q(1)) : nu(1)).toFixed(3)}`)
}
console.log('a0 (km/s)^2/kpc', a0, '=', (a0 * 1e6 / KPC).toExponential(3), 'm/s^2')

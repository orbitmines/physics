// The hydrogen.electron preset (session/Presets.ts): XOR+XOR, carried 'goes along', cube 21 closed, nucleus r < 1.5 at b .5 (+,+) held,
// a free one-point body at b .5 from 5,0,0, with its (polarity, charge) given. Ticks 101..T, per seed: the share of ticks it is within
// R of the centre (R in places: the numbers of `at`; an axis step is 1 place, a diagonal one 1.41) over the share of the points off the
// nucleus within R (a point drawn uniformly). node gen/electron.ts [polarity -1] [charge -1] [T 1500] [seeds 8]
import { readFileSync } from 'node:fs'
const W0 = new URL('..', import.meta.url).pathname
const { read } = await import(W0 + 'ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + 'physics/World.ts')
const [pol, chg, T, seeds] = [process.argv[2] ?? '-1', process.argv[3] ?? '-1', +(process.argv[4] ?? 1500), +(process.argv[5] ?? 8)]
const theory = read.theory(readFileSync(W0 + 'physics/theories/XOR+XOR.ray', 'utf8'))
const N = 21, RS = [2, 3, 4, 6]
const uni = RS.map(() => 0); let P = 0
const per: number[][] = []
for (let seed = 1; seed <= seeds; seed++) {
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: seed * 7919,
    sources: [{ name: 'nucleus', points: { where: 'r < 1.5' }, bright: '.5', polarity: '1', charge: '1' }, { name: 'electron', points: { at: ['5,0,0'] }, bright: '.5', polarity: pol, charge: chg, moves: true }] } as any)
  const sp = w.space
  if (seed === 1) for (let n = 0; n < sp.P; n++) if (w.of.source[n] !== 0) { P++; const R = Math.hypot(sp.at[n * 3], sp.at[n * 3 + 1], sp.at[n * 3 + 2]); RS.forEach((r, i) => { if (R <= r + 1e-6) uni[i]++ }) }
  const where = () => { for (let n = 0; n < sp.P; n++) if (w.of.source[n] === 1) return Math.hypot(sp.at[n * 3], sp.at[n * 3 + 1], sp.at[n * 3 + 2]); return NaN }
  const hit = RS.map(() => 0); let all = 0
  for (let t = 1; t <= T; t++) { w.run(1); if (t > 100) { const R = where(); all++; RS.forEach((r, i) => { if (R <= r + 1e-6) hit[i]++ }) } }
  per.push(hit.map((h, i) => h / all / (uni[i] / P)))
  console.error(`(${pol},${chg}) seed ${seed}: ${per.at(-1)!.map(x => x.toFixed(2)).join(' ')}`)
}
const mean = RS.map((_, i) => per.reduce((a, p) => a + p[i], 0) / seeds), sd = RS.map((_, i) => Math.sqrt(per.reduce((a, p) => a + (p[i] - mean[i]) ** 2, 0) / (seeds - 1) / seeds))
console.log(`electron (${pol},${chg}) by a (+,+) nucleus, ${seeds} seeds x ${T} ticks: ` + RS.map((r, i) => `R<=${r}: ${mean[i].toFixed(2)}x ± ${sd[i].toFixed(2)}`).join(' | '))

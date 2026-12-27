import { box, World, Field, AS_WRITTEN, theoryOf } from './lib.ts'
const drop = (process.env.DROP ?? '/t').split(',').filter(Boolean)
const TH: any = (() => { const t: any = theoryOf('G'); return { ...t, rules: t.rules.filter((r: any) => !drop.includes(r.id)) } })()
const w: any = new World({ ...box(4).setup, theory: TH, space: { geometry: 'EVEN24', size: [16, 16, 16], ends: ['closed', 'closed', 'closed'] }, readings: AS_WRITTEN, seed: 1 } as any)
w.run(40); const P = w.space.P, W = w.space.W, sp = w.space
// per ray: lit before /1, its partner lit, removed by /1; split by whether it was lit at pass /1 of the tick before (age >= 1 tick on the same ray? no: by whether its point stands)
const stats: Record<string, [number, number]> = {}
const add = (k: string, rem: number) => { stats[k] ??= [0, 0]; stats[k][0]++; stats[k][1] += rem }
let prevCreated = new Uint8Array(P * W)
for (let t = 0; t < 30; t++) {
  const before = w.of.active.slice()
  w.step() // /1
  const after = w.of.active
  for (let r = 0; r < P * W; r++) if (before[r]) { const o = sp.across[r]; const partner = o >= 0 ? before[o] : 0; const rem = after[r] ? 0 : 1
    add(`partner ${partner}`, rem); add(`created last tick ${prevCreated[r]} partner ${partner}`, rem) }
  const nr = TH.rules.length; for (let p = 1; p < nr - 0; p++) { if (TH.rules[p].id === '/2') { const b2 = w.of.active.slice(); w.step(); const a2 = w.of.active; prevCreated = new Uint8Array(P * W); for (let r = 0; r < P * W; r++) if (!b2[r] && a2[r]) prevCreated[r] = 1 } else w.step() }
  // after /2 the created ray moves in /c next tick before /1: track by shifting along its way
  const moved = new Uint8Array(P * W); for (let r = 0; r < P * W; r++) if (prevCreated[r]) { const n = Math.floor(r / W), d = r - n * W; const o = sp.across[r]; if (o >= 0) { const m = Math.floor(o / W); moved[m * W + d] = 1 } } prevCreated = moved
}
for (const [k, [n, s]] of Object.entries(stats).sort()) console.log(k.padEnd(36), n, (s / n).toFixed(4))

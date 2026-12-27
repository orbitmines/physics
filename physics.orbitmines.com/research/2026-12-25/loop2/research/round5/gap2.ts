// Decision 2's field gap: on the rays (creation reads the tick's start), what creation sees and lights, against the field's
// independent-ways formula. Steps pass by pass; at the start of /2 reads `was` (tick start) and `active` (now).
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wt6/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 16), T = +(process.env.T ?? 300), T0 = +(process.env.T0 ?? 100)
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: +(process.env.SEED ?? 1), start: { lit: '.197869' }, sources: [] } as any)
const sp = w.space, W = sp.W, P = sp.P, ids = w.rules.map((r: any) => r.id), C = ids.indexOf('/2')
const hist = new Float64Array(13), okk = new Float64Array(13), litk = new Float64Array(13)
const acc = { ticks: 0, rhoWas: 0, rhoNow: 0, made: 0, targets: 0, targetsLitNow: 0, created: 0, fieldMade: 0, fieldTargets: 0, lineDark: 0, tgtDarkGivenLine: 0, lines: 0, darkLines: 0 }
while (w.tick < T) {
  if (w.pass === C && w.tick >= T0) {
    const was = w.of.was, act = w.of.active; let lw = 0, ln = 0; for (let r = 0; r < P * W; r++) { lw += was[r]; ln += act[r] }
    const rw = lw / (P * W), rn = ln / (P * W); acc.rhoWas += rw; acc.rhoNow += rn; acc.ticks++
    const tgt = new Uint8Array(P * W)
    for (let n = 0; n < P; n++) { let ok = 1, any = 0; const mine: number[] = []
      for (let d = 0; d < W; d++) { const r = n * W + d, b = sp.opposite[r]; if (r > b) continue; acc.lines++
        if (!was[r] && !was[b]) { acc.darkLines++
          for (const x of [r, b]) { const q = sp.across[x]; if (q >= 0) { const t = sp.opposite[q]; if (was[t]) ok = 0; else acc.tgtDarkGivenLine += .5; mine.push(t) } }
          any = 1 } }
      { let k = 0, lit = 0; for (let d = 0; d < W; d++) { const r = n * W + d, b = sp.opposite[r]; if (r > b) continue; if (!was[r] && !was[b]) k++ } hist[k]++; if (ok && any) okk[k]++ }
      if (ok && any) { acc.made++; for (const t of mine) { acc.targets++; if (act[t]) acc.targetsLitNow++; tgt[t] = 1 } } }
    // the field's own formula, every way lit independently at the tick-start mean
    const dl = (1 - rw) ** 2, t1 = 1 - rw, L = W / 2, all = (1 - dl * (1 - t1 * t1)) ** L, none = (1 - dl) ** L
    acc.fieldMade += all - none; acc.fieldTargets += 2 * L * all / (1 - dl * (1 - t1 * t1)) * dl * t1 * t1
    const before = Uint8Array.from(act); w.step(); let c = 0; for (let r = 0; r < P * W; r++) if (w.of.active[r] && !before[r]) c++; acc.created += c / P
    continue }
  w.step() }
const k = acc.ticks
const tot = hist.reduce((a, b) => a + b, 0), rw = acc.rhoWas / k, Cb = (n: number, j: number): number => j === 0 ? 1 : Cb(n, j - 1) * (n - j + 1) / j
console.log('k  P(k) rays  binomial  P(ok|k) rays  (1-rho)^(2k)')
for (let j = 0; j <= 12; j++) console.log(j, (hist[j] / tot).toFixed(4), (Cb(12, j) * ((1 - rw) ** 2) ** j * (1 - (1 - rw) ** 2) ** (12 - j)).toFixed(4), (okk[j] / Math.max(1, hist[j])).toFixed(4), ((1 - rw) ** (2 * j)).toFixed(4))
console.log(JSON.stringify({ N, rhoWas: acc.rhoWas / k, rhoNow: acc.rhoNow / k, madePerPoint: acc.made / k / P, fieldMade: acc.fieldMade / k, targetsPerPoint: acc.targets / k / P, fieldTargets: acc.fieldTargets / k,
  litNowAtTargets: acc.targetsLitNow / Math.max(1, acc.targets), createdPerPoint: acc.created / k, darkLineShare: acc.darkLines / acc.lines, darkLineField: (1 - acc.rhoWas / k) ** 2, tgtDarkGivenDarkLine: acc.tgtDarkGivenLine / acc.darkLines }))

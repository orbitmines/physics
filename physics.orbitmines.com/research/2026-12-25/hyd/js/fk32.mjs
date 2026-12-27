// QM-4 (critic round 6): the growth rate of − round a steady + sender, per shell, from the rules' passes.
// births of − per − ray per tick (rays that come on with polarity − in a pass, not moved there) and deaths (go off, not moved),
// read pass by pass; the movement pass only moves, so its gains and losses are counted apart (they balance across a shell's edge).
// args: tag N until from bright charge   env APP THEORY RULESOFF
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.APP
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts'))
const th0 = read.theory(readFileSync(process.env.THEORY ?? join(here, 'physics/theories/XOR+XOR.ray'), 'utf8')), off = (process.env.RULESOFF ?? '').split(',').filter(Boolean)
const theory = off.length ? { ...th0, rules: th0.rules.filter(r => !off.includes(r.id ?? r.name)) } : th0
const [tag, N, until, from, bright, charge] = process.argv.slice(2)
const space = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [+N, +N, +N], ends: ['open', 'open', 'open'] }
const sources = +bright > 0 ? [{ name: 'sender', points: { where: 'x * x + y * y + z * z < .8' }, bright, polarity: '1', charge }] : []
const w = new World({ theory, space, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: +(process.env.SEED ?? 61), start: { lit: '.2' }, sources })
const s = w.space, W = s.W, P = s.P, act = w.of.active, pol = w.of.polarity
let srcPts = 0; if (sources.length) { for (let p = 0; p < P; p++) if (s.at[p*3]**2 + s.at[p*3+1]**2 + s.at[p*3+2]**2 < .8) srcPts++ }
console.error('matched points: sender', srcPts, 'box span', s.at.reduce((m, v) => Math.max(m, v), -1e9).toFixed(2), 'rules', theory.rules.map(r => r.id).join(' '))
const rb = new Int16Array(P); for (let p = 0; p < P; p++) rb[p] = Math.min(40, Math.floor(Math.hypot(s.at[p * 3], s.at[p * 3 + 1], s.at[p * 3 + 2])))
const NR = 16, nm = new Float64Array(NR), bornM = Array.from({ length: theory.rules.length }, () => new Float64Array(NR)), diedM = Array.from({ length: theory.rules.length }, () => new Float64Array(NR))
let ticks = 0
for (let t = 1; t <= +until; t++) {
  const count = t > +from
  if (count) { ticks++; for (let x = 0; x < P * W; x++) if (act[x] && pol[x] < 0) { const k = rb[(x / W) | 0]; if (k < NR) nm[k]++ } }
  for (let i = 0; i < theory.rules.length; i++) {
    const pre = count ? Uint8Array.from(act) : null, prp = count ? Int8Array.from(pol) : null
    w.step()
    if (!count) continue
    // per point: − on before and after, so a ray that only turned from one way to another at its point is not counted
    for (let p = 0; p < P; p++) { const k = rb[p]; if (k >= NR) continue; let a = 0, b = 0
      for (let e = 0; e < W; e++) { const x = p * W + e; if (pre[x] && prp[x] < 0) a++; if (act[x] && pol[x] < 0) b++ }
      if (b > a) bornM[i][k] += b - a; else diedM[i][k] += a - b }
  }
}
const out = { tag, ticks, rules: theory.rules.map(r => r.id), nm: Array.from(nm, v => v / ticks), born: bornM.map(a => Array.from(a, v => v / ticks)), died: diedM.map(a => Array.from(a, v => v / ticks)) }
writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/fk_${tag}.json`, JSON.stringify(out))
console.error(tag, 'done', ticks)

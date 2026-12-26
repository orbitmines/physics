// heading.kept as Derivation.ts headings() counts it, but with bodies in the box: max |Δ(Σ d̂ + Σ p)| per pass, by rule.
import { readFileSync } from 'node:fs'
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
for (const [label, readings] of [['as written (hold on)', AS_WRITTEN], ['hold off (keeps nothing)', { ...AS_WRITTEN, keeps: 'nothing' }]] as const) {
  const out: Record<string, { most: number, sum: number[], passes: number }> = {}
  for (let seed = 1; seed <= 3; seed++) {
    const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [10, 10, 10], ends: ['closed', 'closed', 'closed'] }, sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.3', moves: true }, { name: 'B', points: { at: ['4,0,0'] }, bright: '.05', moves: true }], events: [], readings, seed, start: { lit: '.2' } } as any), s = w.space, W = s.W
    const total = () => { const p = [0, 0, 0]; for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) for (let i = 0; i < 3; i++) p[i] += s.offset[(r % W) * 3 + i]; for (let k = 0; k < w.S; k++) for (let i = 0; i < 3; i++) p[i] += w.of.momentum[k * 3 + i]; return p }
    for (let k = 0; k < 40 * theory.rules.length; k++) { const id = theory.rules[w.pass].id, a = total(); w.step(); const b = total(), o = out[id] ??= { most: 0, sum: [0, 0, 0], passes: 0 }; const d = b.map((v, i) => v - a[i]); o.most = Math.max(o.most, Math.hypot(...d)); d.forEach((v, i) => o.sum[i] += v); o.passes++ }
  }
  console.log(label, Object.entries(out).map(([id, o]) => `${id}: most ${o.most.toFixed(2)}, net ${o.sum.map(x => x.toFixed(0)).join(',')} over ${o.passes}`).join(' | '))
}

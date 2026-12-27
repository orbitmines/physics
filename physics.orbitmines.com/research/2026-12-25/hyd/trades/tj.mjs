// joined against plain: settled density and trades per point per tick far from the joins, same seed
import { join } from 'node:path'
import { readFileSync } from 'node:fs'
const here = process.env.APP, TH = process.env.TH ?? 'G', N = +(process.env.N ?? 24), T = +(process.env.T ?? 80)
const W_ = await import(join(here, 'physics/World.ts')), { read } = await import(join(here, 'ray/Program.ts'))
const theory = read.theory(readFileSync(join(here, `physics/theories/${TH}.ray`), 'utf8')), ti = theory.rules.findIndex(r => (r.id ?? '') === '/t')
const sp = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [N, N, N], ends: ['closed', 'closed', 'closed'] }
const plain = new W_.World({ theory, space: sp, events: [], readings: { ...W_.AS_WRITTEN, carried: 'goes along', holds: 'one' }, seed: 1, start: { lit: '.2' }, sources: [] })
const s0 = plain.space, c = [...Array(s0.P).keys()].filter(n => Math.hypot(s0.at[n * 3], s0.at[n * 3 + 1], s0.at[n * 3 + 2]) < 1.3)
const edits = []; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) edits.push({ do: 'join', from: s0.key(c[i]), to: s0.key(c[j]) })
for (const kind of ['plain', 'joined']) {
  const w = new W_.World({ theory, space: sp, events: kind === 'joined' ? edits.map(edit => ({ tick: 0, edit })) : [], readings: { ...W_.AS_WRITTEN, carried: 'goes along', holds: 'one' }, seed: 7, start: { lit: '.2' }, sources: [] })
  const s = w.space, W = s.W, act = w.of.active, P = s.P, rr = n => Math.hypot(s.at[n * 3], s.at[n * 3 + 1], s.at[n * 3 + 2])
  const far = [...Array(P).keys()].filter(n => rr(n) > 3 && rr(n) < 5), near = [...Array(P).keys()].filter(n => rr(n) < 1.3)
  let tr = 0, trn = 0, rho = 0, k = 0
  for (let t = 1; t <= T; t++) for (let p = 0; p < theory.rules.length; p++) {
    const pre = p === ti && t > T / 2 ? Uint8Array.from(act) : null; w.step()
    if (pre) { for (const n of far) { let ch = 0; for (let d = 0; d < W; d++) ch += pre[n * W + d] !== act[n * W + d]; tr += ch / 4 } for (const n of near) { let ch = 0; for (let d = 0; d < W; d++) ch += pre[n * W + d] !== act[n * W + d]; trn += ch / 4 }
      let a = 0; for (const n of far) for (let d = 0; d < s0.W; d++) a += act[n * W + d]; rho += a / (far.length * s0.W); k++ } }
  console.log(TH, process.env.TREAD ?? 'R0', kind, 'W', W, 'joins', edits.length, 'far pts', far.length, 'rho', (rho / k).toFixed(4), 'trades/pt/tick far', (tr / k / far.length).toFixed(3), 'near', (trn / k / near.length).toFixed(3))
}

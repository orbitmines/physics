// R4: exact per-pass ledger of sum polarity and sum charge (over lit rays), by rule, XOR+XOR with two held nuclei and a free electron.
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
for (const name of ['XOR', 'XOR+XOR']) {
  const theory = read.theory(readFileSync(W0 + `/physics/theories/${name}.ray`, 'utf8')), hasq = theory.carried.includes('charge')
  for (const bodies of ['none', 'nuclei+electron']) {
    const out: Record<string, { pol: number[], q: number[], n: number }> = {}
    for (let seed = 1; seed <= 3; seed++) {
      const sources = bodies === 'none' ? [] : [
        { name: 'N1', points: { at: ['-3,0,0'] }, bright: '.1', polarity: '1', ...(hasq ? { charge: '1' } : {}) },
        { name: 'N2', points: { at: ['3,0,0'] }, bright: '.1', polarity: '1', ...(hasq ? { charge: '1' } : {}) },
        { name: 'E', points: { at: ['0,3,0'] }, bright: '.1', polarity: '-1', ...(hasq ? { charge: '-1' } : {}), moves: true, mass: 4000 }]
      const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [12, 12, 12], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' }, sources } as any)
      const sum = () => { let p = 0, q = 0; for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { p += w.of.polarity[r]; if (hasq) q += w.of.charge[r] } return [p, q] }
      w.run(20)
      for (let k = 0; k < 40 * theory.rules.length; k++) { const id = theory.rules[w.pass].id, a = sum(); w.step(); const b = sum(); const o = out[id] ??= { pol: [], q: [], n: 0 }; o.pol.push(b[0] - a[0]); o.q.push(b[1] - a[1]); o.n++ }
    }
    const st = (x: number[]) => { const m = x.reduce((a, b) => a + b, 0) / x.length, rms = Math.sqrt(x.reduce((a, b) => a + b * b, 0) / x.length); return `mean ${m.toFixed(2)} rms ${rms.toFixed(2)} max|${Math.max(...x.map(Math.abs))}|` }
    console.log(`${name} ${bodies}:`); for (const [id, o] of Object.entries(out)) console.log(`  ${id.padEnd(5)} Σpol ${st(o.pol)}   Σcharge ${hasq ? st(o.q) : '-'}`)
  }
}

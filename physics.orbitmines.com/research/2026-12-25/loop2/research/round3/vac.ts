import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const fine = +(process.env.FINE ?? 2), L = +(process.env.L ?? 8), n = L * fine
const w: any = new World({ theory, space: { geometry: 'ways', ways: 48, fine, dimension: 3, size: [n, n, n], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.115' }, sources: [] } as any)
const f: any = new Field(w, true); f.run(60); const sp = w.space, P = sp.P, W = sp.W
const per = new Float64Array(P); for (let p = 0; p < P; p++) { let s = 0; for (let d = 0; d < W; d++) s += f.of.f0[p * W + d]; per[p] = s }
// interior only (3+ from walls)
const vals: number[] = []; for (let p = 0; p < P; p++) { const x = sp.at[p * 3], y = sp.at[p * 3 + 1], z = sp.at[p * 3 + 2], h = n / 2 - 3; if (Math.abs(x) < h && Math.abs(y) < h && Math.abs(z) < h) vals.push(per[p]) }
const m = vals.reduce((a, b) => a + b) / vals.length, sd = Math.sqrt(vals.reduce((a, b) => a + (b - m) ** 2, 0) / vals.length)
console.log(process.env.NOTAP ? 'notap' : 'tap', 'fine', fine, 'interior places', vals.length, 'mean lit/place', m.toFixed(3), 'rel sd', (sd / m).toFixed(4), 'min', (Math.min(...vals) / m).toFixed(3), 'max', (Math.max(...vals) / m).toFixed(3))

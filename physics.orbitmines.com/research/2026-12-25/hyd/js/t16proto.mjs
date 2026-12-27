import { readFileSync } from 'node:fs'
const app = '/tmp/claude-1000/s/682900924797/scratchpad/hyd-main/physics.orbitmines.com/'
const { read } = await import(app + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(app + (process.env.DIR ?? 'physics') + '/World.ts'), { Field } = await import(app + (process.env.DIR ?? 'physics') + '/Field.ts')
const theory = read.theory(readFileSync(app + 'physics/theories/XOR+XOR.ray', 'utf8'))
const ring = [[2, 0, 0], [1, 2, 0], [-1, 2, 0], [-2, 0, 0], [-1, -2, 0], [1, -2, 0]].map(p => p.join(','))
const events = ring.map((a, i) => ({ tick: 0, edit: { do: 'join', from: a, to: ring[(i + 1) % ring.length] } })).concat(ring.slice(0, 3).map((a, i) => ({ tick: 0, edit: { do: 'join', from: a, to: ring[i + 3] } })))
const s = { theory, space: { geometry: process.env.GEO ?? 'EVEN24', size: [8, 8, 8], ends: ['closed', 'closed', 'closed'] }, sources: [], events, readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' } }
const T = +(process.env.T ?? 40), t0 = performance.now()
const f = new Field(new World(s)), sp = f.world.space, W = sp.W, WAYS = sp.WAYS
console.log('W', W, 'WAYS', WAYS, 'noise kernel', f.kernels.some(k => /noise/.test(k.kernel.name)), 'hand kernel', f.kernels.some(k => /_hand/.test(k.kernel.name)))
const joinedRays = []; for (let r = 0; r < sp.P * W; r++) if (r % W >= WAYS && sp.across[r] >= 0) joinedRays.push(r)
const fnet = () => { let v = 0; for (const r of joinedRays) f.species.forEach(x => { v += f.of[x.name][r] * (x.kind.polarity ?? 0) }); return v }
let fsum = 0, n = 0; for (let t = 1; t <= T; t++) { f.run(1); if (t > T / 2) { fsum += fnet(); n++ } }
let rsum = 0, rn = 0; for (let seed = 1; seed <= 8; seed++) { const w = new World({ ...s, seed }); for (let t = 1; t <= T; t++) { w.run(1); if (t > T / 2) { for (const r of joinedRays) rsum += w.of.active[r] * w.of.polarity[r]; rn++ } } }
console.log('joined rays', joinedRays.length, 'net + on them: field', (fsum / n).toFixed(3), 'rays', (rsum / rn).toFixed(3), ((performance.now() - t0) / 1000).toFixed(0) + 's')

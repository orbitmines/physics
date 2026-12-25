// hash of every ray list on the six-point ring (field.test.ts hand-back test) after T ticks, rays and field; arg: physics dir
import { createHash } from 'node:crypto'
const dir = process.argv[2], T = +(process.argv[3] ?? 40), base = '/tmp/claude-1000/s/682900924797/scratchpad/hyd-main/physics.orbitmines.com/'
const { World, AS_WRITTEN } = await import(base + dir + '/World.ts'), { Field } = await import(base + dir + '/Field.ts'), { read } = await import(base + 'ray/Program.ts'), fs = await import('node:fs')
const theory = read.theory(fs.readFileSync(base + dir + '/theories/XOR+XOR.ray', 'utf8'))
const at = [[2, 0, 0], [1, 2, 0], [-1, 2, 0], [-2, 0, 0], [-1, -2, 0], [1, -2, 0]].map(p => p.join(','))
const events = at.map((a, i) => ({ tick: 0, edit: { do: 'join', from: a, to: at[(i + 1) % at.length] } })).concat(at.slice(0, 3).map((a, i) => ({ tick: 0, edit: { do: 'join', from: a, to: at[i + 3] } })))
const s = { theory, space: { geometry: 'EVEN24', size: [8, 8, 8], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.2' }, events, sources: [], seed: 1, readings: AS_WRITTEN }
const h = createHash('sha256'), w = new World(s); w.run(T)
for (const k of Object.keys(w.of).sort()) h.update(k + ':' + Buffer.from(new Float64Array(Array.from(w.of[k])).buffer).toString('hex'))
const f = new Field(new World(s)); f.run(T); const hf = createHash('sha256'); for (const k of Object.keys(f.of).sort()) hf.update(k + ':' + Array.from(f.of[k]).map(x => x.toFixed(9)).join(','))
let net = 0; const sp = w.space; for (let r = 0; r < sp.P * sp.W; r++) if (r % sp.W >= sp.WAYS && sp.across[r] >= 0) net += w.of.active[r] * w.of.polarity[r]
console.log(dir, 'rays', h.digest('hex').slice(0, 16), 'field', hf.digest('hex').slice(0, 16), 'closed-way net + (rays, seed 1)', net)

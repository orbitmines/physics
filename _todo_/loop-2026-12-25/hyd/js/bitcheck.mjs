// Same world, both versions: every list of the rays (World) and the field (Field) after the ticks, hashed.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const app = '/tmp/claude-1000/s/682900924797/scratchpad/hyd-main/physics.orbitmines.com/'
const { read } = await import(app + 'ray/Program.ts')
const [dir, theoryName = 'XOR+XOR', ticks = '12', geo = 'ways'] = process.argv.slice(2)
const { AS_WRITTEN, World } = await import(app + dir + '/World.ts'), { Field } = await import(app + dir + '/Field.ts')
const theory = read.theory(readFileSync(app + `physics/theories/${theoryName}.ray`, 'utf8'))
const space = geo === 'ways' ? { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [9, 9, 9], ends: ['open', 'open', 'open'] } : { geometry: 'nearest', ways: 12, dimension: 3, size: [9, 9, 9], ends: ['open', 'open', 'open'] }
const setup = { theory, space, events: [{ tick: 3, edit: { do: 'light', points: { at: ['0,0,0', '1,0,0'] }, polarity: 1, charge: 1 } }], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 3, start: { lit: '.2' }, sources: [] }
const w = new World(setup), f = new Field(new World(setup))
w.run(+ticks); f.run(+ticks)
const h = (of) => { const x = createHash('sha256'); for (const k of Object.keys(of).sort()) { const a = of[k]; if (a?.buffer) x.update(k).update(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)) } return x.digest('hex').slice(0, 16) }
console.log(dir, theoryName, geo, 'rays', h(w.of), 'field', h(f.of))

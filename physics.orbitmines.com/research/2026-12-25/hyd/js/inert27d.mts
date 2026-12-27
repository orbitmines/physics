// a charged nucleus source on a plain space (the EM cloud's setup, small): the field's species after T ticks, hashed
const { readFileSync } = await import('node:fs'), { createHash } = await import('node:crypto')
const here = process.argv[2]
const { read } = await import(here + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(here + 'physics/World.ts'), { Field } = await import(here + 'physics/Field.ts'), { EVEN } = await import(here + 'physics/ElectroDynamics.ts').catch(() => ({ EVEN: undefined })) as any
const theory = read.theory(readFileSync(here + `physics/theories/XOR+XOR.ray`, 'utf8'))
const f = new Field(new World({ theory, space: { geometry: 'EVEN24', size: [12, 12, 12], ends: ['closed', 'closed', 'closed'] }, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' },
  sources: [{ name: 'p', points: { where: 'x * x + y * y + z * z < 2.1' }, bright: '.5', polarity: '1', charge: '1' }] } as any))
const o: any = {}
for (const t of [1, 2, 5, 20]) { f.run(t === 1 ? 1 : t - (o.last ?? 0)); o.last = t; const h = createHash('sha256'); for (const s of f.species) h.update(Buffer.from(f.of[s.name].buffer, f.of[s.name].byteOffset, f.of[s.name].byteLength)); o[t] = h.digest('hex').slice(0, 12) }
console.log(JSON.stringify(o))

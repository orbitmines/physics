const { readFileSync } = await import('node:fs'), { createHash } = await import('node:crypto')
const here = process.argv[2], geometry = process.argv[3] ?? 'BCC8'
const { read } = await import(here + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(here + 'physics/World.ts'), { Field } = await import(here + 'physics/Field.ts')
const theory = read.theory(readFileSync(here + `physics/theories/XOR+XOR.ray`, 'utf8'))
const f = new Field(new World({ theory, space: { geometry, size: [10, 10, 10], ends: ['closed', 'closed', 'closed'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } } as any))
f.run(30); const o: any = {}
for (const k of Object.keys(f.of)) { const v = (f.of as any)[k]; o[k] = createHash('sha256').update(Buffer.from(v.buffer, v.byteOffset, v.byteLength)).digest('hex').slice(0, 10) }
console.log(JSON.stringify(o))

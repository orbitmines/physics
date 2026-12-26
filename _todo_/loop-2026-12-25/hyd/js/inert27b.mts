const { readFileSync } = await import('node:fs')
const here = process.argv[2]
const { read } = await import(here + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(here + 'physics/World.ts'), { Field } = await import(here + 'physics/Field.ts')
const theory = read.theory(readFileSync(here + `physics/theories/XOR+XOR.ray`, 'utf8'))
const f = new Field(new World({ theory, space: { geometry: 'BCC8', size: [10, 10, 10], ends: ['closed', 'closed', 'closed'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } } as any))
console.log('reals', (f as any).reals.length, 'lists', Object.keys(f.of).join(','))
console.log(f.kernels.map(k => k.kernel.name).join(','))
for (const t of [0, 1, 2, 5, 30]) { if (t) f.run(t - ((f as any)._t ?? 0)); (f as any)._t = t; console.log(t, f.species.map(s => f.of[s.name].reduce((a: number, b: number) => a + b, 0).toFixed(6)).join(' ')) }

const here = '/tmp/claude-1000/s/682900924797/scratchpad/hyd-main/physics.orbitmines.com/'
const { readFileSync } = await import('node:fs'), { read } = await import(here + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(here + 'physics/World.ts'), { Field } = await import(here + 'physics/Field.ts')
for (const n of ['G', 'XOR', 'XOR+XOR']) { const theory = read.theory(readFileSync(here + `physics/theories/${n}.ray`, 'utf8')); const f = new Field(new World({ theory, space: { geometry: 'EVEN24', size: [6, 6, 6], ends: ['closed', 'closed', 'closed'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1 })); f.run(2); console.log(n, 'builds and runs') }
// the flaw itself: a field kernel with root in it is refused
const proto = Field.prototype as any; console.log('check present:', readFileSync(here + 'physics/Field.ts', 'utf8').includes('on the field\'s reals write'))

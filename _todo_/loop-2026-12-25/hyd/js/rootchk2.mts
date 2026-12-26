const here = '/tmp/claude-1000/s/682900924797/scratchpad/hyd-main/physics.orbitmines.com/'
const { readFileSync } = await import('node:fs'), { read } = await import(here + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(here + 'physics/World.ts'), { Field } = await import(here + 'physics/FieldRootProbe.ts')
const theory = read.theory(readFileSync(here + 'physics/theories/XOR+XOR.ray', 'utf8'))
try { new Field(new World({ theory, space: { geometry: 'EVEN24', size: [6, 6, 6], ends: ['closed', 'closed', 'closed'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1 }), false, { pairs: true }); console.log('NOT refused') } catch (e) { console.log('refused:', (e as Error).message.slice(0, 160)) }

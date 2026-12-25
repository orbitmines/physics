import { world, Field, pt } from './lib.ts'
const t0 = Date.now(); const w: any = world([{ points: pt(0), bright: '.1' }], +(process.argv[2] ?? 20)); const f: any = new Field(w, true); const t1 = Date.now(); f.run(100); console.log('build', t1 - t0, 'ms; 100 ticks', Date.now() - t1, 'ms')

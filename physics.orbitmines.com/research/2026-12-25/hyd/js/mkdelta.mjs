// delta_s = C_s(41) - O(41): one tick's sending of sign s, as a change of the whole field state.
import { writeFileSync } from 'node:fs'
import { make } from './common.mjs'
const N = +process.argv[2], O = make(N, '0', '1'), Cp = make(N, 't == 40 ? .5 : 0', '1'), Cm = make(N, 't == 40 ? .5 : 0', '-1')
for (let t = 0; t < 41; t++) { O.f.run(1); Cp.f.run(1); Cm.f.run(1) }
const d = (C) => { const out = new Float32Array(O.f.reals.length); for (let i = 0; i < out.length; i++) out[i] = C.f.reals[i] - O.f.reals[i]; return out }
writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/delta_${N}_p.bin`, Buffer.from(d(Cp).buffer)); writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/delta_${N}_m.bin`, Buffer.from(d(Cm).buffer))
for (const s of ['p','m']) writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/delta_${N}_${s}.bin.ok`, 'ok'); console.error('delta written', O.f.tick, O.f.pass)

import { box } from './lib.ts'
const w: any = box(4), s = w.space, W = s.W; let sx = 0; const ls: Record<string, number> = {}
for (let d = 0; d < W; d++) { const o = [0, 1, 2].map(i => s.offset[d * 3 + i]); sx += o[0] ** 2; const l = Math.hypot(...o).toFixed(3); ls[l] = (ls[l] ?? 0) + 1 }
console.log('ways by length', ls, 'c_s^2 = <o_x^2> =', sx / W, 'c_s =', Math.sqrt(sx / W), 'unit x^2 mean', [...Array(W).keys()].reduce((a, d) => a + (s.unit[d * 3] / 256) ** 2, 0) / W)

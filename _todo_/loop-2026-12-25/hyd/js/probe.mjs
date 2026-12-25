import { make } from './common.mjs'
const B = make(21, '0', '1'), s = B.w.space
let ball = 0, sh = {}; for (let n = 0; n < s.P; n++) { const r = Math.hypot(s.at[n * 3], s.at[n * 3 + 1], s.at[n * 3 + 2]); if (r < 1.55) ball++; const k = Math.round(r * 10) / 10; sh[k] = (sh[k] || 0) + 1 }
console.log('ball<1.55', ball, 'key example', s.key(0), s.at.slice(0, 3), 'W', s.W, 'spread', s.spread, 'source', [...B.w.of.source].filter(x => x >= 0).length)
let acc = 0; for (const k of Object.keys(sh).map(Number).sort((a, b) => a - b)) { acc += sh[k]; if (k > 1 && k < 3.6) process.stdout.write(`${k}:${sh[k]} `) } console.log()

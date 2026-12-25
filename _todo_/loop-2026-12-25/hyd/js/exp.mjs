// Steady nucleus of brightness bg: the field it holds, then the response to delta_+ and delta_- added at tick 41 (linear, eps).
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { make, reader } from './common.mjs'
const [tag, N = '29', bg = '.02', eps = '.2', until = '90'] = process.argv.slice(2), n = +N, e = +eps
const B = make(n, bg, '1'), R = reader(B), t0 = performance.now(), out = { bin: { NB: R.NB, RM: R.RM, cnt: R.cnt }, bg, base: {}, p: {}, m: {} }
for (let t = 0; t < 41; t++) B.f.run(1)
const s41 = B.f.save()
for (let t = 42; t <= +until; t++) { B.f.run(1); out.base[t] = R.read1(B.f) }
console.error(tag, 'base done', ((performance.now() - t0) / 1000).toFixed(0))
for (const s of ['p', 'm']) {
  const file = `/tmp/claude-1000/s/682900924797/scratchpad/hyd/delta_${N}_${s}.bin`; while (!existsSync(file + '.ok')) await new Promise(r => setTimeout(r, 5000))
  const dl = new Float32Array(readFileSync(file).buffer.slice(0)); B.f.load(s41); for (let i = 0; i < dl.length; i++) B.f.reals[i] += e * dl[i]
  for (let t = 42; t <= +until; t++) { B.f.run(1); const [a, b] = R.read1(B.f), [c, d] = out.base[t]; out[s][t] = [a.map((v, i) => (v - c[i]) / e), b.map((v, i) => (v - d[i]) / e)] }
  console.error(tag, s, 'done', ((performance.now() - t0) / 1000).toFixed(0))
}
writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/exp_${tag}.json`, JSON.stringify(out)); console.error(tag, 'all done')

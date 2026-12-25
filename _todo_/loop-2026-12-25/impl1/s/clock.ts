const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { sends } = await import(W0 + '/physics/Derivation.ts')
const { readFileSync } = await import('node:fs')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
for (const q of [.5, 1, 2]) { const x = sends(theory, q, +(process.env.T ?? 10)); console.log(`q ${q} beta ${x.v.toFixed(3)} sent/held ${x.sent.toFixed(4)} sqrt(1-b2) ${Math.sqrt(1 - x.v * x.v).toFixed(4)} 1-b/12 ${(1 - x.v / 12).toFixed(4)} stood ${x.stood?.toFixed(4)}`) }

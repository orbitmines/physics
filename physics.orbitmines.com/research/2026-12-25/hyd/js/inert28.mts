// the closure is inert where a space has no sub-cycles: kernel text and every real after 30 ticks, candidate against pristine
const { readFileSync, writeFileSync } = await import('node:fs'), { createHash } = await import('node:crypto')
const here = process.argv[2], out: any = {}
const { read } = await import(here + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(here + 'physics/World.ts'), { Field } = await import(here + 'physics/Field.ts')
for (const n of ['G', 'XOR', 'XOR+XOR']) for (const geometry of ['BCC8', 'EVEN24']) {
  const theory = read.theory(readFileSync(here + `physics/theories/${n}.ray`, 'utf8'))
  const mk = () => new World({ theory, space: { geometry, size: [10, 10, 10], ends: ['closed', 'closed', 'closed'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, ...(n === 'G' ? {} : { start: { lit: '.2' } }) } as any)
  const f = new Field(mk()); f.run(30)
  const h = createHash('sha256'); for (const k of f.kernels) h.update(k.kernel.name + '\n' + (k.kernel as any).text + '\n')
  const r = createHash('sha256'); r.update(Buffer.from((f as any).reals.buffer))
  const w = mk(); w.run(30); const a = createHash('sha256'); for (const k of ['active', 'polarity']) if ((w.of as any)[k]) { const v = (w.of as any)[k]; a.update(Buffer.from(v.buffer, v.byteOffset, v.byteLength)) }
  out[`${n} ${geometry}`] = { kernels: h.digest('hex').slice(0, 16), reals: r.digest('hex').slice(0, 16), rays: a.digest('hex').slice(0, 16), subs: (f as any).subs?.length ?? 'none' }
}
console.log(JSON.stringify(out, null, 1))

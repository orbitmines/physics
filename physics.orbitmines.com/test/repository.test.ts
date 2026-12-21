// The repository managed from the page: what is read, written, run and kept, and by whom not. On a repository of its own.
import '../server/ray.ts'
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const at = mkdtempSync(join(tmpdir(), 'physics-repo-')), data = mkdtempSync(join(tmpdir(), 'physics-data-')), outside = mkdtempSync(join(tmpdir(), 'physics-out-')), git = (...a: string[]) => execFileSync('git', a, { cwd: at, encoding: 'utf8' })
let r: typeof import('../server/Repository.ts')
const put = (p: string, t: string) => { mkdirSync(join(at, p, '..'), { recursive: true }); writeFileSync(join(at, p), t) }
before(async () => {
  git('init', '-q', '-b', 'main'); git('config', 'user.name', 'Test'); git('config', 'user.email', 'test@example.org'); git('config', 'commit.gpgsign', 'false')
  put('implementation/One.ray', 'class One\n'); put('implementation/README.md', 'How it is written\n'); put('languages/x/x.ts', 'made\n'); put('theorems/a.law/index.html', '<p>a</p>'); put('theorems/a.law/README.md', '# a.law\n\n> What is it?\n'); put('theorems/a.law/proof.json', JSON.stringify({ theories: [{ theory: 'G', results: [{ signature: JSON.stringify({ concluded: 'a = b', standing: true, missing: [], steps: [1, 2] }) }] }] })); put('.env', 'secret')
  put('implementation/physics.ray/G.ray', 'x\n')
  // A command line of its own, which says what it was given, and waits where it is told to.
  put('implementation/ray/bootstrap/cli.ts', `import { readFileSync } from 'node:fs'; const [what, ...rest] = process.argv.slice(2); if (what === 'check') { if (readFileSync(rest[0], 'utf8').includes('((')) { console.error('No end to that'); process.exit(1) } } else { console.log(what, ...rest); if (rest[0] === 'wait') setTimeout(() => {}, 60000); if (rest[0] === 'fail') process.exit(3) }`)
  git('add', '-A'); git('commit', '-q', '-m', 'first'); symlinkSync(outside, join(at, 'implementation/out')); writeFileSync(join(outside, 'x.md'), 'theirs')
  process.env.REPOSITORY = at; process.env.DATA = data; r = await import('../server/Repository.ts')
})
after(() => { r.close(); for (const d of [at, data, outside]) rmSync(d, { recursive: true, force: true }) })
const over = async (id: number) => { for (let i = 0; i < 200; i++) { const p = r.printed(id); if (p.to) return p; await new Promise(x => setTimeout(x, 50)) } throw new Error('It never ended') }

test('sources are what is written by hand, and nothing generated', async () => { assert.deepEqual((await r.sources()).map(s => s.path), ['implementation/One.ray', 'implementation/README.md', 'implementation/physics.ray/G.ray']) })
test('no path leads out, to a secret, or to what is generated', async () => {
  for (const p of ['../x.md', '/etc/passwd', 'implementation/../../x.md', '.env', '.git/config', 'implementation/out/x.md', '']) assert.throws(() => r.file(p), Error, p)
  for (const p of ['languages/x/x.md', 'theorems/a.law/README.md', 'implementation/ray/bootstrap/cli.ts', 'implementation/out/y.md', '../y.ray', '.git/y.md']) await assert.rejects(r.write(p, 'x'), Error, p)
  assert.deepEqual(readdirSync(outside), ['x.md']); assert.equal(readFileSync(join(at, 'theorems/a.law/README.md'), 'utf8').includes('What is it?'), true)
})
test('written, read back, put aside, and never over someone else\'s', async () => {
  const f = r.file('implementation/One.ray'), w = await r.write(f.path, 'class One ((\n', f.when); assert.match(w.says, /No end to that/); assert.equal((await r.write(f.path, 'class Two\n', w.when)).says, '')
  await assert.rejects(r.write(f.path, 'class Three\n', f.when), /changed since/); assert.equal(r.file(f.path).text, 'class Two\n')
  const kept = readdirSync(join(data, 'before/implementation/One.ray')).map(x => readFileSync(join(data, 'before/implementation/One.ray', x), 'utf8')); assert.ok(kept.includes('class One\n'))
  assert.deepEqual((await r.find('class two')).map(h => [h.path, h.line]), [['implementation/One.ray', 1]]); assert.deepEqual(await r.find('nowhere at all'), [])
})
test('kept is only what was chosen, and put back only what was kept', async () => {
  await r.write('implementation/New.ray', 'class New\n'); const s = await r.status(); assert.deepEqual(s.files.filter(f => f.path.endsWith('.ray')).map(f => [f.path, f.how]).sort(), [['implementation/New.ray', 'new'], ['implementation/One.ray', 'changed']])
  assert.match(await r.diff('implementation/One.ray'), /\+class Two/); await assert.rejects(r.keep('x', ['implementation/README.md'])); await assert.rejects(r.keep(' ', ['implementation/New.ray'])); await assert.rejects(r.keep('x', ['--all']))
  const step = await r.keep('a new one', ['implementation/New.ray']); assert.equal(step.says, 'a new one'); assert.deepEqual(git('show', '--name-only', '--format=', 'HEAD').trim(), 'implementation/New.ray'); assert.match(await r.show(step.id), /class New/); await assert.rejects(r.show('--output=x'))
  await r.back('implementation/One.ray'); assert.equal(r.file('implementation/One.ray').text, 'class One\n')
})
test('commands run one after another, are followed and stopped', async () => {
  const told: string[] = []; r.done(j => { told.push(j.what) }); const a = r.start('gen', ['wait'], 'me'), b = r.start('test', ['fail'], 'me'); assert.equal(b.waits, true)
  for (let i = 0; i < 100 && !r.printed(a.id).said; i++) await new Promise(x => setTimeout(x, 50)); assert.ok(r.stop(a.id)); assert.equal((await over(a.id)).stopped, true); const p = await over(b.id); assert.equal(p.code, 3); assert.deepEqual(p.lines, ['test fail']); assert.deepEqual(told, ['gen', 'test'])
  for (const n of ['--record', '-x', 'a;b', '../x']) assert.throws(() => r.start('test', [n], 'me')); assert.throws(() => r.start('constructor', [], 'me')); assert.equal((await over(r.start('gen', ['C++', 'C#'], 'me').id)).lines[0], 'gen C++ C#')
})
test('what was proved, and its page', () => { assert.deepEqual(r.theorems(), [{ id: 'a.law', asks: 'What is it?', rules: [], answers: [{ theory: 'G', says: 'a = b', stands: true, missing: 0, steps: 2 }] }]); const d = r.derivation('a.law'); assert.equal(d.asks, 'What is it?'); assert.equal(d.theories[0].results[0].concluded, 'a = b'); assert.throws(() => r.derivation('../a.law')); assert.ok(r.page('a.law')); assert.equal(r.page('..'), undefined); assert.ok(existsSync(at)) })
test('a session\'s rules are asked what G is asked, once, and never by the name of the command', async () => {
  // A prover of its own kind here would be the repository's; what is checked is that it is asked once and its answer kept.
  assert.throws(() => r.start('prove', ['/etc/passwd'], 'me')); const theory = 'Mine: Theory = class {\n  name = "Mine"\n}\n', a = r.prove('Mine', theory, ['/1'], 'me'), b = r.prove('Mine', theory, ['/1'], 'me'); assert.equal(a.id, b.id); assert.equal(a.job, b.job); assert.notEqual(r.proof(`${theory} `, ['/1']).id, a.id)
  await over(a.job!); writeFileSync(join(data, 'proofs', `${a.id}.json`), JSON.stringify({ terms: [], seconds: 1, answers: [{ id: 'a.law', says: 'a = c', stands: true }] })); assert.equal(r.proof(theory, ['/1']).proof!.answers[0].says, 'a = c')
})

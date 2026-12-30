/*
 * `node gen/visuals.mjs [id ...]`: every visual the article plays, made by the editor itself from its presets - each opened in a
 * session of its own in a headless Chrome with the graphics card, run on the rules, and filmed tick by tick off the stage at the
 * old film's size (View.recorder): films/<id>/animation.webm, and snapshot.png (its last frame, twice the
 * size). FILM_SPEED=60 films every tick (the hydrogen looks that build over a period need it). The editor must be running (`npm run dev`, PORT or 4191). Films already there are kept unless named.
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const base = `http://localhost:${process.env.PORT ?? 4191}`, here = new URL('..', import.meta.url).pathname, out = join(here, 'films')
/** Each visual the article plays, and the preset it is made from (the rule films are the editor's strips, film.*). */
export const VISUALS = Object.fromEntries([...['annihilation', 'creation', 'movement', 'emission', 'transport'].map(r => [`rule.${r}`, `film.${r}`]), ['space.expansion', 'film.expansion'], ...['opposite', 'alike', 'creation'].map(r => [`rule.xor.${r}`, `film.xor.${r}`]), ['rule.steering', 'film.steer.body'],
  ...['gravity.rain', 'gravity.rest', 'gravity.pass', 'gravity.pull', 'solar.inner', 'galaxy.curves', 'galaxy.rar', 'galaxy.point', 'galaxy.many', 'galaxy.simulation', 'galaxy.medium', 'galaxy.formed',
    'video.milkyway', 'video.milkyway.measured', 'video.andromeda', 'video.andromeda.measured', 'video.collision', 'video.collision.measured'].map(id => [id, id]),
  /* hydrogen's twelve states, each counted (white-blue), signed (+ warm, − cool) and how it forms */
  ...['100', '200', '210', '211', '300', '310', '320', '321', '400', '410', '421', '432'].flatMap(([n, l, m]) => [[`atom.cloud.${n}${l}${m}`, `hydrogen.n${n}l${l}m${m}`], [`atom.signed.${n}${l}${m}`, `hydrogen.signed.n${n}l${l}m${m}`], [`atom.form.${n}${l}${m}`, `hydrogen.form.n${n}l${l}m${m}`]])])
const asked = process.argv.slice(2), ids = asked.length ? asked : Object.keys(VISUALS).filter(id => !existsSync(join(out, id, 'animation.webm')))
const sleep = ms => new Promise(r => setTimeout(r, ms))
const dir = mkdtempSync(join(tmpdir(), 'visuals-'))
const chrome = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--password-store=basic', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--window-size=1400,900',
  '--use-angle=gl-egl', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--disable-vulkan-surface', '--ignore-gpu-blocklist', 'about:blank'])
const url = await new Promise(r => { let t = ''; chrome.stderr.on('data', x => { t += x; const m = /ws:\/\/\S+/.exec(t); if (m) r(m[0]) }) })
const ws = new WebSocket(url); await new Promise(r => { ws.onopen = r }); let n = 0; const waits = new Map()
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { waits.get(m.id)?.(m); waits.delete(m.id) }
  /* a crashed page (out of memory) answers nothing: fail what waits on it at once rather than after the hour */
  if (m.method === 'Inspector.targetCrashed' || m.method === 'Target.targetCrashed') { for (const [i, r] of waits) r({ error: { message: 'page crashed' } }); waits.clear() } }
const cmd = (method, params = {}, sessionId, ms = 3_600_000) => new Promise(r => { const i = ++n; waits.set(i, r); ws.send(JSON.stringify({ id: i, method, params, sessionId })); setTimeout(() => { if (waits.delete(i)) r({ result: {} }) }, ms) })
for (const id of ids) {
  const t0 = Date.now(), s = await (await fetch(`${base}/sessions`, { method: 'POST', headers: { 'x-new': '1' }, body: JSON.stringify({ preset: VISUALS[id] ?? id }) })).json()
  const { result: { targetId } } = await cmd('Target.createTarget', { url: `${base}/s/${s.id.slice(1)}#${s.key}` }), { result: { sessionId } } = await cmd('Target.attachToTarget', { targetId, flatten: true })
  await cmd('Inspector.enable', {}, sessionId, 5000)
  let made
  for (let k = 0; k < 600 && !made; k++) { await sleep(1000)
    const r = await cmd('Runtime.evaluate', { expression: `globalThis.physics?.view?.recorder ? physics.record(1${process.env.FILM_SPEED ? `, undefined, ${+process.env.FILM_SPEED}` : ''}) : null`, awaitPromise: true, returnByValue: true }, sessionId)
    if (r.result?.exceptionDetails) { const why = r.result.exceptionDetails.exception?.description?.split('\n')[0]; if (/Not a film/.test(why) && k < 30) continue; console.log(id, 'failed:', why); break }
    const bad = r.error?.message ?? r.result?.exceptionDetails?.exception?.description; if (bad) { console.log(id, 'failed:', bad); break }
    made = r.result?.result?.value }
  if (made) { mkdirSync(join(out, id), { recursive: true }); writeFileSync(join(out, id, 'animation.webm'), Buffer.from(made.webm, 'base64')); writeFileSync(join(out, id, 'snapshot.png'), Buffer.from(made.png, 'base64'))
    console.log(id, `${made.width}×${made.height}`, `${((Date.now() - t0) / 1000).toFixed(0)}s`) }
  await cmd('Runtime.evaluate', { expression: 'physics.link.ask("forget", { id: physics.link.id }).catch(() => {})', awaitPromise: true }, sessionId, 5000)
  await cmd('Target.closeTarget', { targetId }, undefined, 5000)
}
ws.close(); chrome.kill(); await sleep(1500); try { rmSync(dir, { recursive: true, force: true }) } catch { }
process.exit(0)

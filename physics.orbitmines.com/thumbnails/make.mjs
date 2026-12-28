// The pictures on the presets' tiles under Projects, made by running each preset for a few seconds in a browser.
// `node thumbnails/make.mjs [presets...]` with this server running (PORT, default 4180) and Chrome on the PATH; `--missing` for only
// those that have none yet. The server runs it so by itself, in the background, when it starts (server/main.ts).
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const base = `http://localhost:${process.env.PORT ?? 4180}`, here = import.meta.dirname, sleep = ms => new Promise(r => setTimeout(r, ms))
const { presets } = await (await fetch(`${base}/sessions`)).json(), missing = process.argv.includes('--missing'), want = process.argv.slice(2).filter(x => x !== '--missing').concat(missing ? presets.filter(p => !p.thumb).map(p => p.id) : []), dir = mkdtempSync(join(tmpdir(), 'thumbs-'))
// Chrome goes when this does, however this goes. It is started by a shell beside it that looks every two seconds for this process
// and for the server that started it, and ends Chrome (and its folder) when either has gone - also where this was killed outright,
// before any handler here ran (a server restarting): else every restart left a headless Chrome behind, ~1 GB each.
const parent = process.ppid
const chrome = spawn('sh', ['-c', 'q() { kill $c 2>/dev/null; wait $c; rm -rf "' + dir + '"; exit 0; }; "$0" "$@" & c=$!; trap q TERM INT HUP; while kill -0 ' + process.pid + ' 2>/dev/null && kill -0 ' + parent + ' 2>/dev/null && kill -0 $c 2>/dev/null; do sleep 2; done; q', process.env.CHROME ?? 'google-chrome', ...['--headless=new', '--password-store=basic', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--window-size=960,540', '--hide-scrollbars', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu']], { stdio: ['ignore', 'ignore', 'pipe'] })
const quit = () => { try { chrome.kill('SIGTERM') } catch {} try { rmSync(dir, { recursive: true, force: true }) } catch {} process.exit(0) }
for (const sig of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(sig, quit)
setInterval(() => { if (process.ppid !== parent) quit() }, 2000).unref()
const url = await new Promise((r, j) => { let t = ''; chrome.stderr.on('data', x => { t += x; const m = /ws:\/\/\S+/.exec(t); if (m) r(m[0]) }); setTimeout(() => j(new Error(t)), 15000) })
const ws = new WebSocket(url); await new Promise(r => { ws.onopen = r }); let n = 0; const wait = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)?.(m); wait.delete(m.id) } }
const cmd = (method, params = {}, sessionId) => new Promise((r, j) => { const id = ++n; wait.set(id, r); ws.send(JSON.stringify({ id, method, params, sessionId })); setTimeout(() => { if (wait.delete(id)) j(new Error(`${method} took too long`)) }, 30000) })
try {
  for (const p of presets.filter(p => !(want.length || missing) || want.includes(p.id))) {
    try {
    const s = await (await fetch(`${base}/sessions`, { method: 'POST', headers: { 'x-new': '1' }, body: JSON.stringify({ preset: p.id }) })).json()
    const { result: { targetId } } = await cmd('Target.createTarget', { url: `${base}/s/${s.id.slice(1)}#${s.key}` }), { result: { sessionId } } = await cmd('Target.attachToTarget', { targetId, flatten: true })
    const js = async x => (await cmd('Runtime.evaluate', { expression: `(async()=>{${x}})()`, awaitPromise: true, returnByValue: true }, sessionId)).result.result.value
    await sleep(3000); await js(`const l = physics.link; l.done('', l.graph.set(l.id + '/clock', { playing: true, speed: 12 }))`); await sleep(Number(process.env.SECONDS ?? 5) * 1000)
    const data = await js(`const v = physics.view; v.leave({ left: 0, right: 0, top: 0, bottom: 0 }); v.fit(); v.dirty = true; v.render(); const c = document.createElement('canvas'), k = 480 / v.canvas.width; c.width = 480; c.height = Math.round(v.canvas.height * k); c.getContext('2d').drawImage(v.canvas, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .8)`)
    if (data?.startsWith('data:image/webp')) { writeFileSync(join(here, `${p.id}.webp`), Buffer.from(data.split(',')[1], 'base64')); console.log(`  ${p.id}`) } else console.log(`  ${p.id}: no picture`)
    // the session made for it is not kept: it was only for its picture
    await js(`physics.link.ask('forget', { id: physics.link.id }).catch(() => {}); await new Promise(r => setTimeout(r, 500)); return 1`)
    await cmd('Target.closeTarget', { targetId })
    } catch (e) { console.log(`  ${p.id}: ${e.message}`) }
  }
} finally { ws.close(); chrome.kill(); await sleep(300); rmSync(dir, { recursive: true, force: true }) }

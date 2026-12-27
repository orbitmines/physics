// `npm run sheet` (and the server, as results land: server/Sheet.ts): every law on one picture. It's the editor's own laws list with
// every law opened, shot from a running server (PORT) in a headless Chrome of its own, and written to media/laws.jpg.
import { spawn } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const here = resolve(import.meta.dirname, '..'), to = resolve(process.argv[2] ?? join(here, '..', 'media', 'laws.jpg')), port = process.env.PORT ?? '4180'
const WIDTH = 840, DPR = 2, CHUNK = 3000
const chromeAt = process.env.CHROME ?? ['/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync) ?? 'google-chrome'
const dir = mkdtempSync(join(tmpdir(), 'laws-sheet-'))
const chrome = spawn(chromeAt, ['--headless=new', '--password-store=basic', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--hide-scrollbars', '--window-size=1600,1200', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
const end = (code: number) => { try { chrome.kill('SIGKILL') } catch { } try { rmSync(dir, { recursive: true, force: true }) } catch { } process.exit(code) }
process.on('SIGTERM', () => end(1)); setTimeout(() => { console.error('the sheet took too long'); end(1) }, 420_000).unref()
try {
  const url = await new Promise<string>((ok, no) => { let t = ''; chrome.stderr!.on('data', x => { t += x; const m = /ws:\/\/\S+/.exec(t); if (m) ok(m[0]) }); chrome.on('exit', () => no(new Error('Chrome ended'))) })
  const ws = new WebSocket(url); await new Promise(r => ws.onopen = r); let n = 0; const waiting = new Map<number, (m: any) => void>()
  ws.onmessage = e => { const m = JSON.parse(String(e.data)); if (m.id) { waiting.get(m.id)?.(m); waiting.delete(m.id) } }
  const cmd = (method: string, params: object = {}, sessionId?: string) => new Promise<any>(r => { const i = ++n; waiting.set(i, r); ws.send(JSON.stringify({ id: i, method, params, sessionId })) })
  // a session of a tiny world, opened with the laws list (?laws=all)
  // one session kept for it (DATA/sheet.json), so the server doesn't gather a new one every time
  const keptAt = join(resolve(process.env.DATA ?? join(here, '.data')), 'sheet.json'), make = async () => { const x = await (await fetch(`http://localhost:${port}/sessions`, { method: 'POST', headers: { 'x-new': '1' }, body: JSON.stringify({ preset: 'rule.creation' }) })).json() as { id: string, key: string }; writeFileSync(keptAt, JSON.stringify(x)); return x }
  let s: { id: string, key: string }; try { s = JSON.parse(readFileSync(keptAt, 'utf8')); if (!(await fetch(`http://localhost:${port}/s/${s.id.replace('@', '')}`)).ok) s = await make() } catch { s = await make() }
  const { result: { targetId } } = await cmd('Target.createTarget', { url: `http://localhost:${port}/s/${s.id.replace('@', '')}?laws=all#${encodeURIComponent(s.key)}` })
  const { result: { sessionId } } = await cmd('Target.attachToTarget', { targetId, flatten: true })
  await cmd('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: DPR, mobile: false }, sessionId)
  const ev = async (x: string) => (await cmd('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }, sessionId)).result?.result?.value
  const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
  for (let i = 0; i < 90; i++) { if (await ev(`document.querySelectorAll(".laws .law-more").length > 50`)) break; await sleep(1000) }
  await sleep(800)
  // a copy of the list on the page's background at its full height, so the panel's height and scroll don't cut it off
  const height = await ev(`(() => {
    const el = document.querySelector('.laws'); if (!el) return 0
    const host = document.createElement('div'); host.id = 'sheet'
    host.style.cssText = 'position:absolute;left:0;top:0;width:${WIDTH}px;padding:24px 28px 32px;background:var(--bg);z-index:2147483647;'
    const copy = el.cloneNode(true); copy.style.overflow = 'visible'; host.appendChild(copy)
    for (const x of document.body.children) x.style.display = 'none'
    document.body.style.overflow = 'visible'; document.documentElement.style.overflow = 'visible'; document.body.style.height = 'auto'; document.documentElement.style.height = 'auto'
    host.querySelector('.laws-head')?.style.setProperty('position', 'static')
    document.body.appendChild(host); return Math.ceil(host.getBoundingClientRect().height)
  })()`) as number
  if (!height) throw new Error('No laws list on the page')
  await sleep(500)
  // shot in pieces (a screenshot has a max size), then put together
  // a JPEG is at most 65535 high: a very long list is shot a little smaller
  const k = Math.min(1, 65000 / (height * DPR)), W = Math.round(WIDTH * DPR * k), H = Math.round(height * DPR * k)
  const sharp = (await import('sharp')).default, parts: { input: Buffer, top: number, left: number }[] = []
  for (let y = 0; y < height; y += CHUNK) {
    const h = Math.min(CHUNK, height - y), shot = await cmd('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y, width: WIDTH, height: h, scale: k } }, sessionId)
    parts.push({ input: Buffer.from(shot.result.data, 'base64'), top: Math.round(y * DPR * k), left: 0 })
  }
  mkdirSync(dirname(to), { recursive: true })
  await sharp({ create: { width: W, height: H, channels: 3, background: '#07070b' }, limitInputPixels: false }).composite(parts).jpeg({ quality: 70, chromaSubsampling: '4:2:0' }).toFile(to)
  await cmd('Target.closeTarget', { targetId })
  console.log(to, `${W}x${H}`); end(0)
} catch (e) { console.error((e as Error).message); end(1) }

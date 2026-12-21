/*
 * A browser that gives the page the graphics card. On Linux, Chrome has WebGPU and yet finds no card with it (no adapter) unless
 * Vulkan is switched on, which it isn't as it comes (its own drawing stays on OpenGL: through Vulkan too, it has no WebGL left); a page can't switch that on, and a Chrome that is open already takes no flags.
 * So this opens one more, with that switched on and a profile of its own (.data/browser): the one in use is left as it is.
 * By itself (`npm run open`) or from the page, where whoever sits at this computer asks for it.
 */
import { spawn } from 'node:child_process'
import { accessSync, constants, existsSync, mkdirSync } from 'node:fs'
import { delimiter, join } from 'node:path'
import { config } from './config.ts'

const NAMES = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'microsoft-edge-stable', 'brave-browser', 'vivaldi']
const PLACES: Partial<Record<NodeJS.Platform, string[]>> = {
  darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'],
  win32: [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(x => x !== undefined).flatMap(d => [join(d, 'Google/Chrome/Application/chrome.exe'), join(d, 'Microsoft/Edge/Application/msedge.exe')]),
}
const runs = (p: string) => { try { accessSync(p, constants.X_OK); return true } catch { return false } }
export const browser = () => process.env.BROWSER_PATH || [...PLACES[process.platform] ?? [], ...(process.env.PATH ?? '').split(delimiter).filter(Boolean).flatMap(d => NAMES.map(n => join(d, n)))].find(runs)
export const FLAGS = process.platform === 'linux' ? ['--enable-features=Vulkan', '--use-angle=gl'] : []
/** Opens a page of this server (`path`), and says where it could not. */
export async function openPage(path = '/') {
  if (!/^\/(s\/[a-z0-9]{6,20})?$/.test(path)) throw new Error('Not a page of this'); const at = browser(); if (!at) throw new Error('No Chrome, Chromium or Edge was found here: set BROWSER_PATH to one')
  if (process.platform === 'linux' && !process.env.DISPLAY && !process.env.WAYLAND_DISPLAY) throw new Error('This was started without a screen, so it can open no window: run `npm run open` from where you have one')
  const profile = join(config.data, 'browser'); if (!existsSync(profile)) mkdirSync(profile, { recursive: true, mode: 0o700 })
  await new Promise<void>((r, j) => { const c = spawn(at, [`--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', ...FLAGS, `http://localhost:${config.port}${path}`], { detached: true, stdio: 'ignore' }); c.once('error', j); c.once('spawn', () => { c.unref(); r() }) }); return true
}
if (import.meta.main) {
  // By itself: the page, once there is a server to give it.
  const there = () => fetch(`http://localhost:${config.port}/`, { signal: AbortSignal.timeout(3000) }).then(() => true, () => false)
  if (!await there()) { console.log(`Nothing runs on port ${config.port} yet: start it with \`npm run dev\` or \`npm start\` (waiting a minute for it)`); for (let i = 0; i < 60 && !await there(); i++) await new Promise(r => setTimeout(r, 1000)); if (!await there()) process.exit(1) }
  try { await openPage() } catch (e) { console.error((e as Error).message); process.exit(1) }
}

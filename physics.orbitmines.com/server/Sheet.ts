// EVERY LAW ON ONE PICTURE, for the repository's README (media/laws.jpg): the editor's own laws list with every law opened, shot by
// gen/sheet.ts from this server. Done again whenever the report is (server/Report.ts), at most every five minutes, niced and in a
// process of its own that is ended if it takes too long.
import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { config, log } from './config.ts'

let soon: ReturnType<typeof setTimeout> | null = null, last = 0, busy = false
export function sheetWritten() {
  if (soon || busy) return
  const wait = Math.max(0, last + 5 * 60_000 - Date.now()) + 5000
  soon = setTimeout(() => {
    soon = null; last = Date.now(); busy = true
    const c = spawn('nice', ['-n', '15', process.execPath, join(config.here, 'gen', 'sheet.ts')], { env: { ...process.env, PORT: String(config.port), DATA: config.data }, stdio: 'ignore' })
    const kill = setTimeout(() => c.kill('SIGTERM'), 300_000); kill.unref?.()
    c.on('exit', code => { busy = false; clearTimeout(kill); if (code) log(`the laws picture wasn't made (${code}); tried again with the next result`) })
  }, wait); soon.unref?.()
}

// Headless Chromes left behind: the thumbnail maker's (thumbnails/make.mjs, /tmp/thumbs-*), the card's (physics/Card.ts,
// /tmp/physics-card-*) and the laws picture's (gen/sheet.ts, /tmp/laws-sheet-*). Each is started by a shell or a node process that
// ends it with itself; one whose starter is gone - handed to the system's init - is an orphan, about a GB each. Ended at the
// server's start, its folder taken away.
import { readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const KINDS = ['thumbs-', 'physics-card-', 'laws-sheet-']
// (Chrome writes its whole command line as one string over its own: then it is split at spaces)
const cmdline = (pid: number) => { try { const xs = readFileSync(`/proc/${pid}/cmdline`, 'utf8').split('\0').filter(Boolean); return xs.length === 1 ? xs[0].split(' ') : xs } catch { return null } }
const ppidOf = (pid: number) => { try { const st = readFileSync(`/proc/${pid}/stat`, 'utf8'); return Number(st.slice(st.lastIndexOf(')') + 2).split(' ')[1]) } catch { return -1 } }

/** The orphaned Chromes ended, and what each held: [pid, folder]. Where there is no /proc, none. */
export function reap(log: (s: string) => void = () => {}): [number, string][] {
  const out: [number, string][] = []
  let pids: number[]; try { pids = readdirSync('/proc').filter(d => /^\d+$/.test(d)).map(Number) } catch { return out }
  for (const pid of pids) {
    const args = cmdline(pid); if (!args || !/chrom/i.test(args[0] ?? '') || args.some(a => a.startsWith('--type='))) continue
    const dir = args.find(a => a.startsWith('--user-data-dir='))?.slice('--user-data-dir='.length); if (!dir) continue
    const base = dir.slice(dir.lastIndexOf('/') + 1); if (!KINDS.some(k => base.startsWith(k)) || !dir.startsWith(tmpdir()) && !dir.startsWith('/tmp/')) continue
    // its starter: a shell or node that is still there; else it was handed on (to init, or a session's systemd)
    const parent = cmdline(ppidOf(pid)), starter = parent && /(^|\/)(node|sh|bash|dash)$/.test(parent[0] ?? '')
    if (starter) continue
    try { process.kill(pid, 'SIGTERM') } catch { continue }
    setTimeout(() => { try { process.kill(pid, 'SIGKILL') } catch { /* gone */ } try { rmSync(dir, { recursive: true, force: true }) } catch { /* kept */ } }, 3000).unref()
    out.push([pid, dir]); log(`reaped a headless Chrome left behind: pid ${pid}, ${join(dir)}`)
  }
  return out
}

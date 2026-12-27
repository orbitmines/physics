/**
 * A research note read in the browser (`/research/<path>`): research/ and spec/ only, read-only, rendered as a plain page whose
 * headings carry their section's number as an anchor (`### 10.46 HBT` is `#s10.46`), so a law's pointer opens at its §.
 * Only for whoever runs this (the notes are not published): main.ts asks `here` first.
 */
import { readFileSync, realpathSync, statSync } from 'node:fs'
import { join, sep } from 'node:path'

const app = join(import.meta.dirname, '..')
const ROOTS = ['research', 'spec'].map(d => { try { return realpathSync(join(app, d)) } catch { return join(app, d) } })
const SHOWN = /\.(md|ts|mjs|py|txt|json)$/

/** The file a `/research/…` path names, or nothing: no `..`, no hidden parts, inside research/ or spec/ once links are followed. */
export function noteAt(asked: string): string | undefined {
  let p: string; try { p = decodeURIComponent(asked) } catch { return }
  if (!p || p.includes('\0') || p.includes('\\') || p.split('/').some(x => x === '..' || x === '.' || x.startsWith('.')) || !SHOWN.test(p)) return
  const rel = p.startsWith('spec/') ? p : `research/${p}`
  let real: string; try { real = realpathSync(join(app, rel)) } catch { return }
  if (!ROOTS.some(r => real.startsWith(r + sep)) || !statSync(real).isFile()) return
  return real
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const inline = (s: string) => esc(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noreferrer">$1</a>')

/** Markdown as these notes use it: headings, lists, fenced code, tables kept as text, paragraphs. */
export function renderNote(file: string, title: string): string {
  const text = readFileSync(file, 'utf8')
  if (!file.endsWith('.md')) return page(title, `<pre>${esc(text)}</pre>`)
  const out: string[] = []; let code = false, list = false, para: string[] = []
  const flush = () => { if (para.length) out.push(`<p>${para.map(inline).join(' ')}</p>`); para = []; if (list) { out.push('</ul>'); list = false } }
  for (const line of text.split('\n')) {
    if (line.startsWith('```')) { if (code) { out.push('</pre>'); code = false } else { flush(); out.push('<pre>'); code = true } continue }
    if (code) { out.push(esc(line)); continue }
    const h = /^(#{1,6})\s+(.*)$/.exec(line)
    if (h) { flush(); const n = /^§?(\d+(?:\.\d+)*)\b/.exec(h[2])?.[1]; out.push(`<h${h[1].length}${n ? ` id="s${n}"` : ''}>${inline(h[2])}${n ? ` <a class="here" href="#s${n}">§</a>` : ''}</h${h[1].length}>`); continue }
    const li = /^\s*[-*]\s+(.*)$/.exec(line)
    if (li) { if (para.length) { out.push(`<p>${para.map(inline).join(' ')}</p>`); para = [] } if (!list) { out.push('<ul>'); list = true } out.push(`<li>${inline(li[1])}</li>`); continue }
    if (/^\|/.test(line)) { flush(); out.push(`<pre class="table">${esc(line)}</pre>`); continue }
    if (!line.trim()) { flush(); continue }
    if (list) { out.push('</ul>'); list = false }
    para.push(line)
  }
  flush(); if (code) out.push('</pre>')
  return page(title, out.join('\n'))
}
const page = (title: string, body: string) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>
body { background: #0b0c12; color: #d6d8e2; font: 14px/1.55 ui-sans-serif, system-ui, sans-serif; max-width: 920px; margin: 24px auto; padding: 0 20px }
h1, h2, h3, h4 { color: #fff; line-height: 1.3; scroll-margin-top: 12px } :target { background: rgba(255,176,42,.14); outline: 1px solid rgba(255,176,42,.5) }
code, pre { font: 12.5px/1.45 ui-monospace, monospace; background: #151722; border-radius: 4px } code { padding: 0 3px } pre { padding: 8px 10px; overflow-x: auto; white-space: pre-wrap }
pre.table { margin: 0; padding: 1px 10px; border-radius: 0 } a { color: #8fc7ff } a.here { color: #555; text-decoration: none; font-size: 12px }
.path { color: #8a8fa3; font-size: 12px; margin-bottom: 16px }
</style></head><body><div class="path">${esc(title)}</div>${body}</body></html>`

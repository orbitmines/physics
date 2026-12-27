// EVERY LAW ON ONE PICTURE. The laws list as it looks in the editor, opened in full: each law by area, what physics says of it, and
// under each theory its ring and what was found, drawn as one JPEG for the repository's README (media/laws.jpg). Written from the
// same laws' cache as the report (server/Report.ts), and again by the server whenever the report is (at most every few minutes);
// `npm run sheet` writes it offline.
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { THEORY_NAMES } from '../session/Laws.ts'
import { config } from './config.ts'
import { laws } from './Laws.ts'

type Row = { state: string, says: string, from: string, applies?: false, alt?: { from: string, state: string, says: string } }
type LawRow = { id: string, area: string, name: string, physics: string, ref: string, by: Record<string, Row> }

export const sheetAt = () => join(config.here, '..', 'media', 'laws.jpg')

const W = 3000, COLS = 3, GAP = 36, PAD = 48, CW = (W - 2 * PAD - (COLS - 1) * GAP) / COLS
const C = { bg: '#07070b', panel: '#0e0e16', line: '#ffffff17', text: '#e9e9f0', soft: '#a2a2b6', holds: '#5fe39a', partial: '#ffb02a', fails: '#ff6b6b', unchecked: '#6d8cff', unknown: '#8a8f9e' }
const WORD: Record<string, string> = { holds: 'holds', fails: 'fails', partial: 'in part', unchecked: 'unchecked', unknown: 'not known', 'not measurable': 'nothing to read it off' }
const FROM: Record<string, string> = { run: 'measured', derive: 'derived', research: 'from research', none: '' }
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
/** Lines of at most `n` characters, at most `max` of them (the last cut with an ellipsis). */
function wrap(s: string, n: number, max = 99): string[] {
  const out: string[] = []; let line = ''
  for (const w of s.replace(/\s+/g, ' ').trim().split(' ')) {
    if ((line + ' ' + w).trim().length > n && line) { out.push(line); line = w } else line = (line + ' ' + w).trim()
    if (out.length === max) break
  }
  if (line && out.length < max) out.push(line)
  if (out.length === max && out.join(' ').length < s.replace(/\s+/g, ' ').trim().length) out[max - 1] = out[max - 1].replace(/.{0,2}$/, '…')
  return out
}
/** A state's ring, as in the list: filled, half, broken, dashed or a dot; dimmer with a halo where research says so. */
function ring(x: number, y: number, state: string, from: string, r = 9): string {
  const dim = from === 'research' ? ' opacity=".6"' : '', halo = from === 'research' ? `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="none" stroke="#ffffff70" stroke-width="1.3" stroke-dasharray="1 3" stroke-linecap="round"/>` : ''
  const g = (s: string) => `${halo}<g${dim}>${s}</g>`
  if (state === 'holds') return g(`<circle cx="${x}" cy="${y}" r="${r}" fill="${C.holds}" stroke="#b9f5d0" stroke-width="2"/>`)
  if (state === 'partial') return g(`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C.partial}" stroke-width="2"/><path d="M ${x} ${y - r} A ${r} ${r} 0 0 1 ${x} ${y + r} Z" fill="${C.partial}"/>`)
  if (state === 'fails') { const a = r * .71; return g(`<path d="M ${x + a} ${y - a} A ${r} ${r} 0 1 1 ${x - r * .25} ${y - r * .96}" fill="none" stroke="${C.fails}" stroke-width="2.6" stroke-linecap="round"/>`) }
  if (state === 'unchecked') return g(`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C.unchecked}" stroke-width="2.4" stroke-dasharray="4 3"/>`)
  if (state === 'unknown') return g(`<circle cx="${x}" cy="${y}" r="${r * .32}" fill="${C.unknown}"/>`)
  return g(`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ffffff40" stroke-width="1.6"/>`)
}

/** The picture, as SVG. */
export function sheetSvg(): string {
  const l = laws() as unknown as { laws: LawRow[], areas: string[], engine?: string }
  const theories = THEORY_NAMES as readonly string[]
  // one block a law: its name, what physics says, then a line a theory it applies to
  const NAME = 21, BODY = 16, CH_NAME = (CW - 30) / 10.2, CH_BODY = (CW - 30) / 7.3, CH_SAYS = (CW - 150) / 7.3
  type Block = { h: number, svg: (x: number, y: number) => string }
  const blocks: Block[] = []
  for (const area of l.areas) {
    const xs = l.laws.filter(x => x.area === area); if (!xs.length) continue
    blocks.push({ h: 56, svg: (x, y) => `<text x="${x}" y="${y + 38}" font-size="17" letter-spacing="2.5" font-weight="700" fill="${C.soft}">${esc(area.toUpperCase())} · ${xs.length}</text><line x1="${x}" x2="${x + CW}" y1="${y + 50}" y2="${y + 50}" stroke="${C.line}" stroke-width="2"/>` })
    for (const x of xs) {
      const name = wrap(x.name, CH_NAME, 2), body = x.physics ? wrap(x.physics, CH_BODY, 3) : []
      const rows = theories.map(t => [t, x.by[t]] as const).filter(([, r]) => r && r.applies !== false && r.state !== 'not measurable')
      const says = rows.map(([, r]) => wrap(`${WORD[r.state] ?? r.state}${FROM[r.from] ? ` (${FROM[r.from]})` : ''}${r.says ? `: ${r.says}` : ''}`, CH_SAYS, 2))
      const h = 16 + name.length * (NAME + 6) + body.length * (BODY + 6) + 6 + says.reduce((s, z) => s + Math.max(1, z.length) * (BODY + 5) + 8, 0) + 14
      blocks.push({ h, svg: (bx, by) => {
        let y = by + 16, out = `<rect x="${bx}" y="${by + 4}" width="${CW}" height="${h - 8}" rx="12" fill="${C.panel}" stroke="${C.line}" stroke-width="1.5"/>`
        for (const s of name) { y += NAME + 6; out += `<text x="${bx + 16}" y="${y - 4}" font-size="${NAME}" font-weight="650" fill="${C.text}">${esc(s)}</text>` }
        for (const s of body) { y += BODY + 6; out += `<text x="${bx + 16}" y="${y - 3}" font-size="${BODY}" fill="${C.soft}">${esc(s)}</text>` }
        y += 6
        rows.forEach(([t, r], i) => {
          const z = says[i], top = y
          out += `<text x="${bx + 16}" y="${top + BODY}" font-size="${BODY - 1}" font-weight="700" fill="${C.text}">${esc(t)}</text>` + ring(bx + 116, top + BODY / 2 + 3, r.state, r.from)
          const colour = r.state in C ? (C as Record<string, string>)[r.state] : C.soft
          z.forEach((s, k) => { y += BODY + 5; out += `<text x="${bx + 136}" y="${y - 4}" font-size="${BODY - 1}" fill="${k === 0 ? colour : C.soft}" fill-opacity="${k === 0 ? 1 : .9}">${esc(s)}</text>` })
          if (!z.length) y += BODY + 5
          y += 8
        })
        return out
      } })
    }
  }
  // into columns, in order, each about as tall as the others
  const total = blocks.reduce((s, b) => s + b.h, 0), target = total / COLS, cols: Block[][] = [[]]; let at = 0
  for (const b of blocks) { if (at + b.h / 2 > target * cols.length && cols.length < COLS) cols.push([]); cols[cols.length - 1].push(b); at += b.h }
  const HEAD = 250, height = HEAD + Math.max(...cols.map(c => c.reduce((s, b) => s + b.h, 0))) + PAD
  const counts = theories.map(t => { const rs = l.laws.map(x => x.by[t]).filter(r => r && r.applies !== false && r.state !== 'not measurable'), n = (s: string) => rs.filter(r => r.state === s).length
    return { t, all: rs.length, holds: n('holds'), partial: n('partial'), fails: n('fails'), unchecked: n('unchecked'), unknown: rs.length - n('holds') - n('partial') - n('fails') - n('unchecked') } })
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}" viewBox="0 0 ${W} ${height}" font-family="Inter, Ubuntu, 'DejaVu Sans', sans-serif"><rect width="100%" height="100%" fill="${C.bg}"/>`
  svg += `<text x="${PAD}" y="${PAD + 40}" font-size="44" font-weight="700" fill="${C.text}">What physics needs, against what each theory gives</text>`
  svg += `<text x="${PAD}" y="${PAD + 80}" font-size="19" fill="${C.soft}">${esc(`Every law the editor checks, ${l.laws.length} of them, with what was measured on this engine, what the prover derived, and what research found. Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC from the laws' cache.`)}</text>`
  counts.forEach((c, i) => { const x = PAD + i * 980, y = PAD + 132
    svg += `<text x="${x}" y="${y}" font-size="24" font-weight="700" fill="${C.text}">${esc(c.t)}</text>`
    const parts: [string, number][] = [['holds', c.holds], ['partial', c.partial], ['fails', c.fails], ['unchecked', c.unchecked], ['unknown', c.unknown]]
    let px = x + 150; for (const [s, n] of parts) { svg += ring(px, y - 8, s, 'run', 10) + `<text x="${px + 18}" y="${y}" font-size="20" fill="${C.soft}">${n}</text>`; px += 140 } })
  { let x = PAD, y = PAD + 182
    for (const [s, w] of [['holds', 'holds'], ['partial', 'in part'], ['fails', 'fails'], ['unchecked', 'a check of the measurement failed'], ['unknown', 'not known']] as const) { svg += ring(x + 10, y - 6, s, 'run') + `<text x="${x + 28}" y="${y}" font-size="17" fill="${C.soft}">${w}</text>`; x += 40 + w.length * 9.2 + 30 }
    svg += ring(x + 10, y - 6, 'holds', 'research') + `<text x="${x + 32}" y="${y}" font-size="17" fill="${C.soft}">dimmer, with a dotted halo: from research, not yet measured here</text>` }
  cols.forEach((c, i) => { let y = HEAD; const x = PAD + i * (CW + GAP); for (const b of c) { svg += b.svg(x, y); y += b.h } })
  return svg + '</svg>'
}

/** Draws it and writes media/laws.jpg. */
export async function writeSheet(to = sheetAt()): Promise<string> {
  const sharp = (await import('sharp')).default, svg = sheetSvg()
  mkdirSync(dirname(to), { recursive: true })
  await sharp(Buffer.from(svg), { density: 72, limitInputPixels: false }).flatten({ background: C.bg }).jpeg({ quality: 82, mozjpeg: true }).toFile(to)
  return to
}

let soon: ReturnType<typeof setTimeout> | null = null, last = 0
/** Written again soon, at most every five minutes (a result that lands in the meantime is in the next one). */
export function sheetWritten() {
  if (soon) return
  const wait = Math.max(0, last + 5 * 60_000 - Date.now()) + 2000
  soon = setTimeout(() => { soon = null; last = Date.now(); void writeSheet().catch(() => { /* the next result writes it */ }) }, wait); soon.unref?.()
}

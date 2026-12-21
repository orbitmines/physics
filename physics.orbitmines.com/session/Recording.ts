// A recording is a world that was already run: numbers in rows, frame after frame, and what they are.
export type Recording = { id: string, about: string, files: Record<string, number>, meta?: Record<string, unknown> & { columns?: string[], rows?: number, frames?: number, grid?: number, stars?: number, names?: string[] } }
/** How the numbers of one are to be read, where that is known; its film is shown otherwise. */
export type Shown = { as: 'grid', side: number, /** Numbers a frame takes. */ stride: number, frames: number, many: number, channels: string[], names: string[] } | { as: 'points', count: number, frames: number, many: number, names: string[], reach: number[] } | { as: 'table', columns: string[], rows: number } | { as: 'film' }
export function shownAs(r: Recording): Shown {
  const m = r.meta, n = (r.files['field.f32'] ?? 0) / 4
  if (r.files['frames.f32']) { const c = (m?.channels ?? {}) as Record<string, number>, frames = Number(m?.frames) || 1, stride = Object.values(c).reduce((a, x) => a + x, 0), [size] = Object.values(c), side = Math.sqrt(size), channels = Object.keys(c).filter(k => c[k] === size); if (Number.isInteger(side) && stride * frames * 4 === r.files['frames.f32']) return { as: 'grid', side, stride, frames, many: 1, channels, names: [''] } }
  if (n && m?.grid && typeof m.grid === 'number' && m.columns?.includes('density')) { const many = m.names?.length ?? 1, frames = m.frames ?? 1; if (n === frames * many * m.grid ** 2) return { as: 'grid', side: m.grid, stride: many * m.grid ** 2, frames, many, channels: ['density'], names: m.names ?? [''] } }
  if (n && m?.stars && m.frames && m.columns?.[0] === 'x') { const many = m.names?.length ?? 1; if (n === m.frames * many * m.stars * 2) return { as: 'points', count: m.stars, frames: m.frames, many, names: m.names ?? [''], reach: (m.reach as number[]) ?? [] } }
  if (n && m?.columns && m.rows && n === m.rows * m.columns.length) return { as: 'table', columns: m.columns, rows: m.rows }
  return { as: 'film' }
}

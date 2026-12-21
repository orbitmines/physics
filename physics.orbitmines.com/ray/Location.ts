// A location is a path: `@7f3/sources/a/bright`, the first name a session. What is done to a value is a location too: writing is `x/=`, adding
// `x/&=`, executing `x/()`. Who may is at `x/.who`, `x/=/.who`, …
export type Location = string
export type Method = '' | '=' | '&=' | '()'
export const WHO = '.who'

export const join = (...parts: string[]) => parts.filter(Boolean).join('/')
export const parent = (at: Location) => { const i = at.lastIndexOf('/'); return i < 0 ? '' : at.slice(0, i) }
export const name = (at: Location) => at.slice(at.lastIndexOf('/') + 1)
export const root = (at: Location) => { const i = at.indexOf('/'); return i < 0 ? at : at.slice(0, i) }
export const under = (at: Location, above: Location) => above === '' || at === above || at.startsWith(above + '/')
export const depth = (at: Location, above: Location) => at === above ? 0 : at.slice(above.length + 1).split('/').length

/** From a location up to its root. */
export function* upwards(at: Location) { for (let x = at; x; x = parent(x)) yield x }

const SEGMENT = /^[^\/\u0000-\u001f\u007f]{1,200}$/
export const valid = (at: unknown): at is Location => {
  if (typeof at !== 'string' || at.length > 1500 || !at.startsWith('@')) return false
  const segments = at.split('/')
  return segments.length <= 48 && segments.every(x => SEGMENT.test(x) && x !== '.' && x !== '..' && x !== '__proto__')
}

/** Not `randomUUID`: over http a browser doesn't have it. */
export const uuid = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), x => x.toString(16).padStart(2, '0')).join('')

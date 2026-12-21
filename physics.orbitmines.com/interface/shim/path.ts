// node:path, as far as the repository's scripts use it in a browser: paths under /repo.
export const sep = '/'
export function join(...parts: string[]) { return normalize(parts.filter(Boolean).join('/')) }
export function normalize(p: string) { const out: string[] = []; for (const x of p.split('/')) { if (x === '..') out.pop(); else if (x && x !== '.') out.push(x) } return (p.startsWith('/') ? '/' : '') + out.join('/') }
export const resolve = (...parts: string[]) => join('/', ...parts)
export const dirname = (p: string) => p.slice(0, p.lastIndexOf('/')) || '/'
export const basename = (p: string, ext = '') => { const b = p.slice(p.lastIndexOf('/') + 1); return ext && b.endsWith(ext) ? b.slice(0, -ext.length) : b }
export default { sep, join, normalize, resolve, dirname, basename }

/**
 * Where a law's references can be read (session/Laws.ts `ref`, one citation per `;`): the paper's DOI where it is known, else a
 * Google Scholar search on the citation's text. Data only, so the page can import it (session/Laws.ts reads the theories off disk).
 */
export const REFERENCES: Record<string, string> = {
  'Archibald et al. 2018': 'https://doi.org/10.1038/s41586-018-0265-1',
  'Bailey et al. 1977': 'https://doi.org/10.1038/268301a0',
  'Balmer 1885': 'https://doi.org/10.1002/andp.18852610506',
  'Bertotti, Iess, Tortora 2003': 'https://doi.org/10.1038/nature01997',
  'Bohr 1913': 'https://doi.org/10.1080/14786441308634955',
  'Borexino 2015': 'https://doi.org/10.1103/PhysRevLett.115.231802',
  'Chou et al. 2010': 'https://doi.org/10.1126/science.1192720',
  'Hafele, Keating 1972': 'https://doi.org/10.1126/science.177.4044.166',
  'Hanbury Brown, Twiss 1956': 'https://doi.org/10.1038/177027a0',
  'Ives, Stilwell 1938': 'https://doi.org/10.1364/JOSA.28.000215',
  'Kimble, Dagenais, Mandel 1977': 'https://doi.org/10.1103/PhysRevLett.39.691',
  'Kreuzer 1968': 'https://doi.org/10.1103/PhysRev.169.1007',
  'LIGO/Virgo GW170817': 'https://doi.org/10.3847/2041-8213/aa920c',
  'McGaugh, Lelli, Schombert 2016': 'https://doi.org/10.1103/PhysRevLett.117.201101',
  'Michelson, Morley 1887': 'https://doi.org/10.2475/ajs.s3-34.203.333',
  'Pauli 1925': 'https://doi.org/10.1007/BF02980631',
  'Schrödinger 1926': 'https://doi.org/10.1002/andp.19263840404',
  'Shapiro 1964': 'https://doi.org/10.1103/PhysRevLett.13.789',
  'Williams, Faller, Hill 1971': 'https://doi.org/10.1103/PhysRevLett.26.721',
}
/** A law's `ref` cut in its citations, each with where to read it: a DOI where known (`doi: true`), else a Scholar search. */
export function references(ref: string): { text: string, url: string, doi: boolean }[] {
  return ref.split(';').map(t => t.trim()).filter(Boolean).map(text => {
    const bare = text.replace(/\s*\([^)]*\)\s*$/, ''), url = REFERENCES[text] ?? REFERENCES[bare]
    return { text, url: url ?? `https://scholar.google.com/scholar?q=${encodeURIComponent(bare)}`, doi: !!url }
  })
}
/**
 * The files a research pointer names (`loop2/research.md §10.46`, `hyd/why.md §30; REPORT-2026-12-26.md §4`), as paths in the
 * repository: the loop's notes are under research/2026-12-25/; `memory …` is the assistant's own and has no file.
 */
const ROOTS = ['research/', 'derivations/', 'test/', 'spec/', 'physics/', 'session/', 'server/', 'gen/']
export function researchFiles(pointer: string): { text: string, path?: string }[] {
  return pointer.split(/;\s*/).filter(Boolean).map(text => {
    const m = text.match(/([\w.+-]+\/)*[\w.+-]+\.(md|ts|mjs|py|ray|json)\b|^[\w-]+\/$/), p = m?.[0]
    if (!p || /^memory\b/.test(text)) return { text }
    return { text, path: ROOTS.some(r => p.startsWith(r)) ? p : `research/2026-12-25/${p}` }
  })
}
/**
 * Where a repository file is read in a browser: research/ and spec/ through the editor's own note page (`/research/…`, opened at
 * the pointer's § where it names one), anything else on the repository's page for it (what is pushed).
 */
export function fileUrl(path: string, pointer = '') {
  const at = /§\s*(\d+(?:\.\d+)*)/.exec(pointer)?.[1], hash = at ? `#s${at}` : ''
  if (path.startsWith('research/')) return `/research/${path.slice('research/'.length)}${hash}`
  if (path.startsWith('spec/')) return `/research/${path}${hash}`
  return `https://github.com/orbitmines/physics/blob/main/physics.orbitmines.com/${path}`
}

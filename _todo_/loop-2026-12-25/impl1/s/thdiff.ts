// Every theorem before (base code + committed G.json) against after (this worktree + its new G.json): stands, line, and what it says
import { readFileSync } from 'node:fs'
const [B, A] = [process.env.BASE!, process.env.W0!]
const run = async (W: string, json: string) => { const { read } = await import(W + '/ray/Program.ts'), { theorems } = await import(W + '/physics/Derivation.ts')
  const t = read.theory(readFileSync(W + '/physics/theories/G.ray', 'utf8')), n = JSON.parse(readFileSync(json, 'utf8')); return new Map(theorems(t, n).map((x: any) => [x.id, x])) }
const before = await run(B, process.env.BJSON!), after = await run(A, process.env.AJSON!)
const ids = [...new Set([...before.keys(), ...after.keys()])]
let changed = 0
for (const id of ids) { const b: any = before.get(id), a: any = after.get(id)
  if (!b || !a) { console.log(`${id}: ${b ? 'gone' : 'new'} (${(a ?? b).stands ? 'stands' : 'does not stand'})`); changed++; continue }
  const parts: string[] = []
  if (!!b.stands !== !!a.stands) parts.push(`STANDS ${!!b.stands} -> ${!!a.stands}`)
  if (b.line !== a.line) parts.push(`line: ${b.line} -> ${a.line}`)
  if (b.says !== a.says) parts.push(`says: «${b.says}» -> «${a.says}»`)
  if (parts.length) { changed++; console.log(`== ${id}\n  ${parts.join('\n  ')}`) }
}
console.log(`${ids.length} theorems, ${changed} changed; standing before ${[...before.values()].filter((x: any) => x.stands).length}, after ${[...after.values()].filter((x: any) => x.stands).length}`)

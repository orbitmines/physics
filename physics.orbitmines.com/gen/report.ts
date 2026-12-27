// `npm run report`: the whole theory as markdown (server/Report.ts), written to DATA/REPORT.md, from the laws' cache as it is.
import '../server/ray.ts'
const { report, at } = await import('../server/Report.ts'), { writeFileSync } = await import('node:fs')
writeFileSync(at(), report()); writeFileSync(at(false), report(false)); console.log(at(), at(false)); process.exit(0)

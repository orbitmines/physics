// `npm run report`: the whole theory as markdown (server/Report.ts), written to DATA/REPORT.md, from the laws' cache as it is.
import '../server/ray.ts'
const { report, at } = await import('../server/Report.ts'), { writeFileSync } = await import('node:fs')
writeFileSync(at(), report()); console.log(at()); process.exit(0)

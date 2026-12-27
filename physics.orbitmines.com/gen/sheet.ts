// `npm run sheet`: every law on one picture (server/Sheet.ts), written to media/laws.jpg, from the laws' cache as it is.
import '../server/ray.ts'
const { writeSheet } = await import('../server/Sheet.ts')
console.log(await writeSheet(process.argv[2])); process.exit(0)

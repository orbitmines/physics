// `import text from './G.ray'` outside a browser: what it says, as text.
import { registerHooks } from 'node:module'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
registerHooks({ load: (url, context, next) => url.endsWith('.ray') ? { format: 'module', shortCircuit: true, source: `export default ${JSON.stringify(readFileSync(fileURLToPath(url), 'utf8'))}` } : next(url, context) })

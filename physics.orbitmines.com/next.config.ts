// Next serves only the page: the server (server/main.ts) answers everything else, and esbuild makes the workers.
import { dirname, join } from 'node:path'
const here = import.meta.dirname
const config = {
  reactStrictMode: false, distDir: process.env.NEXT_DIST ?? '.next', devIndicators: false as const, typescript: { ignoreBuildErrors: true },
  // The page reads the repository's generated package beside it, so the repository is the root.
  turbopack: { root: dirname(here), rules: { '*.ray': { loaders: [join(here, 'ray-loader.cjs')], as: '*.js' } } },
}
export default config

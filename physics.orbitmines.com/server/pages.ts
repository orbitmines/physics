import { readFile } from 'node:fs/promises'
// The page, put together when this starts; with --watch again whenever something of it changes.
import * as esbuild from 'esbuild'
import { dirname, join } from 'node:path'
import { config, log } from './config.ts'
export async function pages() {
  const files = new Map<string, Uint8Array>(), out = join(config.here, '.out')
  const settings: esbuild.BuildOptions = {
    entryPoints: { runner: join(config.here, 'interface/runner.worker.ts'), visual: join(config.here, 'interface/visual.worker.ts'), make: join(config.here, 'interface/make.worker.ts'), painter: join(config.here, 'interface/painter.ts'), style: join(config.here, 'interface/style.css') }, bundle: true, format: 'esm', write: false, outdir: out, target: 'es2022', jsx: 'automatic', loader: { '.ray': 'text' }, /* never the names: what draws a picture is told by its classes' names, and so are its colours and what its settings mean */ minifyWhitespace: !config.watch, minifySyntax: !config.watch, sourcemap: config.watch ? 'inline' : false, define: { 'process.env.NODE_ENV': config.watch ? '"development"' : '"production"' }, logLevel: 'warning', logOverride: { 'duplicate-object-key': 'silent', 'duplicate-class-member': 'silent' },
    plugins: [{
      // The repository's measuring scripts in a browser: node's files and paths are the server's, and what they import by a path
      // made at run time is imported where it is.
      name: 'browser', setup: b => {
        b.onResolve({ filter: /^node:(fs|path)$/ }, x => ({ path: join(config.here, `interface/shim/${x.path.slice(5)}.ts`) }))
        b.onLoad({ filter: /bootstrap\/galaxy\.gpu\.ts$/ }, async x => ({ loader: 'ts', resolveDir: dirname(x.path), contents: (await readFile(x.path, 'utf8'))
          .replace(/await import\(join\(OUT, "visuals\.ts"\)\)/g, 'await import("../../../visuals/visuals.ts")').replace(/await import\(join\(repo, "languages", "physics\.ts", ((?:"[\w.]+",? ?)+)\)\)/g, (_, p: string) => `await import("../../../languages/physics.ts/${p.split(',').map(x => x.trim().slice(1, -1)).join('/')}")`) }))
      },
    }, { name: 'kept', setup: b => b.onEnd(r => { for (const f of r.outputFiles ?? []) files.set('/' + f.path.slice(out.length + 1), f.contents); if (config.watch && r.outputFiles?.length) log('The page is ready') }) }],
  }, context = await esbuild.context(settings)
  await context.rebuild(); if (config.watch) await context.watch(); else await context.dispose()
  /** Put together again, after what it is made of was generated anew. */
  const again = async () => { if (config.watch) { await context.rebuild(); return } const c = await esbuild.context(settings); try { await c.rebuild() } finally { await c.dispose() } }
  return { file: (path: string) => files.get(path), again }
}

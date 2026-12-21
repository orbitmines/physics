// The page, put together when this starts; with --watch again whenever something of it changes.
import * as esbuild from 'esbuild'
import { join } from 'node:path'
import { config, log } from './config.ts'
export async function pages() {
  const files = new Map<string, Uint8Array>(), out = join(config.here, '.out')
  const context = await esbuild.context({
    entryPoints: { app: join(config.here, 'interface/main.tsx'), runner: join(config.here, 'interface/runner.worker.ts'), visual: join(config.here, 'interface/visual.worker.ts'), style: join(config.here, 'interface/style.css') }, bundle: true, format: 'esm', write: false, outdir: out, target: 'es2022', jsx: 'automatic', loader: { '.ray': 'text' }, minify: !config.watch, sourcemap: config.watch ? 'inline' : false, define: { 'process.env.NODE_ENV': config.watch ? '"development"' : '"production"' }, logLevel: 'warning', logOverride: { 'duplicate-object-key': 'silent', 'duplicate-class-member': 'silent' },
    plugins: [{ name: 'kept', setup: b => b.onEnd(r => { for (const f of r.outputFiles ?? []) files.set('/' + f.path.slice(out.length + 1), f.contents); if (config.watch && r.outputFiles?.length) log('The page is ready') }) }],
  })
  await context.rebuild(); if (config.watch) await context.watch(); else await context.dispose()
  return { file: (path: string) => files.get(path) }
}

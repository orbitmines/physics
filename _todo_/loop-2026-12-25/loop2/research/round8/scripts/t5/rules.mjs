import { readFileSync } from 'node:fs'
const here='/tmp/claude-1000/s/682900924797/scratchpad/res-clk/physics.orbitmines.com/'
const { read } = await import(here+'ray/Program.ts')
for (const f of process.argv.slice(2)) { const th = read.theory(readFileSync(f,'utf8')); console.log(f, Object.keys(th)); console.log(th.rules.map(r => JSON.stringify(r).slice(0,160))) }

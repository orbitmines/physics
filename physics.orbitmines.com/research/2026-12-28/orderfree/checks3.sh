H=$PWD; N="nice -n 15 /home/fadi/.nvm/versions/node/v26.13.1/bin/node --import ./server/ray.ts"
for c in "POL=0" "POL=1 CH=0" "POL=1 CH=1"; do for st in .02 .2 .8; do echo "== $c start $st"; env HERE=$H MODE=none $c BLOCK=1 L=10 $N --input-type=module -e "
const { run, geo } = await import('/tmp/claude-1000/s/682900924797/scratchpad/ofree/pe2.mjs'); const { P } = geo
const big = []; const { rows } = run($st, 1000, -1, (t, a, into) => { if (t % 250 !== 249) return; const sz = new Map(); for (let n = 0; n < P; n++) { const r = into[n] < 0 ? n : into[n]; sz.set(r, (sz.get(r) ?? 0) + 1) } const v = [...sz.values()].sort((x, y) => y - x); big.push(v[0]) })
const tail = rows.slice(500); console.log('rho met made held bounced', [0,1,2,3,7].map(i => (tail.reduce((x, y) => x + y[i], 0) / tail.length).toFixed(4)).join(' '), 'nocarry', (tail.reduce((x,y)=>x+y[9],0)/tail.length).toFixed(5), 'largest hub', big.join(','), 'sumpol', Math.min(...rows.map(r => r[6])), Math.max(...rows.map(r => r[6])), 'sumq', Math.min(...rows.map(r => r[8])), Math.max(...rows.map(r => r[8])))"; done; done
echo "== front G"; env HERE=$H MODE=none BLOCK=1 L=12 T0=200 K=12 $N ../../ofree/front.mjs
echo "== front XOR"; env HERE=$H MODE=none POL=1 BLOCK=1 L=12 T0=200 K=12 $N ../../ofree/front.mjs

cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
export APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ L=32 T=200 WIN=10
for R in 6 8 12 16; do for g in 24 600; do for b in .05 0; do echo "$g $R $b"; done; done; done | xargs -P 3 -L 1 sh -c 'node js/b2f.mjs $0 $1 $2 > s24/B2_$0_$1_$2.json 2> s24/B2_$0_$1_$2.log'
for R in 6 8 12 16; do echo $R; done | xargs -P 3 -I{} sh -c 'node js/b2label.mjs {} .05 > s24/B2L_{}.json 2> s24/B2L_{}.log'
echo done > s24/run40.done

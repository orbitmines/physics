cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
until [ -f s24/run40.done ]; do sleep 10; done
export APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ THEORY=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/physics/theories/G.ray L=32 T=200 WIN=10 LIT=.197869
for R in 6 8 12; do for k in intact broken none; do echo "$k $R"; done; done | xargs -P 3 -L 1 sh -c 'node js/e2f.mjs $0 $1 0 > s24/GA_$0_$1.json 2> s24/GA_$0_$1.log'
echo done > s24/run41.done

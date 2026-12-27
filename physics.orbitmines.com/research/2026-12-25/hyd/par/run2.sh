cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
export APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ RULESOFF=/t CUT=off SEEDS=4 SEED0=301 SHELLR=3.6 NUCW=closed MODEFILE=/tmp/claude-1000/s/682900924797/scratchpad/hyd/par/rand.json
for k in E0 O0 E1 O1 E2 O2 E3 O3; do echo $k; done | xargs -P 2 -I{} sh -c 'MODE={} node js/rsnap2.mjs PARC_{} 24 S3 all 0 0 80 4 > par/PARC_{}.log 2>&1'
echo done > par/run2.done

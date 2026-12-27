cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
export APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ RULESOFF=/t CUT=off SEEDS=8 SEED0=201 SHELLR=3.6 NUCW=closed
for k in 1 2 3 4 5; do echo $k; done | xargs -P 2 -I{} sh -c 'MODE=L{} node js/rsnap.mjs PAR_{} 24 S3 all 0 0 80 4 > par/PAR_{}.log 2>&1'
echo done > par/run.done

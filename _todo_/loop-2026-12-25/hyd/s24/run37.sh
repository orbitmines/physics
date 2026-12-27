cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
export APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ RULESOFF=/t CUT=off SEEDS=2 SEED0=81 SHELLR=3.6 FLUXLOG=4
(NUCW=closed node js/rsnap.mjs B3i 28 S3 all 0 0 400 4 > s24/B3i.log 2>&1) &
(node js/rsnap.mjs B3b 28 S3 none 0 0 400 4 > s24/B3b.log 2>&1) &
(node js/rsnap.mjs B3p 28 plain none 0 0 400 4 > s24/B3p.log 2>&1) &
wait; echo done > s24/run37.done

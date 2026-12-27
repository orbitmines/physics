cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
until [ -f s24/run35b.done ]; do sleep 10; done
export APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ CUT=off SEEDS=9 SEED0=71 CARRIED="is pushed" SHELLR=3.6 SRC=5 SRCB=.02 SRCQ=0
(NSRC=1 NSRCB=.2 node js/rsnap.mjs E2s5 36 plain none 0 0 160 4 > s24/E2s5.log 2>&1) &
(NSRC=1 NSRCB=.05 node js/rsnap.mjs E2t5 36 plain none 0 0 160 4 > s24/E2t5.log 2>&1) &
(node js/rsnap.mjs E2p5 36 plain none 0 0 160 4 > s24/E2p5.log 2>&1) &
wait; echo done > s24/run35c.done

#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /tmp/claude-1000/s/682900924797/scratchpad/r1
i=0
run() { "$@" & i=$((i+1)); if [ $((i%3)) -eq 0 ]; then wait; fi; }
run node --max-old-space-size=1500 pulse.ts field 192 120 1
run env DROP=/1 node --max-old-space-size=1500 pulse.ts field 192 120 1
run env DROP=/t node --max-old-space-size=1500 pulse.ts field 192 120 1
for s in 1 2 3 4 5 6 7 8; do run node --max-old-space-size=1500 pulse.ts rays 192 120 $s; run env DROP=/1 node --max-old-space-size=1500 pulse.ts rays 192 120 $s; run env DROP=/t node --max-old-space-size=1500 pulse.ts rays 192 120 $s; done
wait; echo done

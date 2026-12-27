#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/r2
for s in 1 2 3; do
  E=-14,0,0 node --max-old-space-size=2500 front.ts 40 22 $s none &
  E=-14,0,0 BODY=0,3,0 BR=.25 node --max-old-space-size=2500 front.ts 40 22 $s body
  wait
done; echo done

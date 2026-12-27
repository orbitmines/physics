#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/r1
i=0; run() { "$@" & i=$((i+1)); if [ $((i%3)) -eq 0 ]; then wait; fi; }
for LD in merge bounce; do run env TH=XOR CH=pol LAND=$LD TAG=pol_${LD}_ node --max-old-space-size=1500 pulse.ts field 192 150 1; for s in 1 2 3 4 5 6; do run env TH=XOR CH=pol LAND=$LD TAG=pol_${LD}_ node --max-old-space-size=1500 pulse.ts rays 192 150 $s; done; done
wait; echo done

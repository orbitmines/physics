#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/r1
TH=XOR CH=pol LAND=darkc TAG=pol_darkc_ node --max-old-space-size=1500 pulse.ts field 192 150 1 &
for s in 1 2; do TH=XOR CH=pol LAND=darkc TAG=pol_darkc_ node --max-old-space-size=1500 pulse.ts rays 192 150 $s & done; wait
for s in 3 4 5 6; do TH=XOR CH=pol LAND=darkc TAG=pol_darkc_ node --max-old-space-size=1500 pulse.ts rays 192 150 $s & done; wait; echo done

#!/bin/bash
# one decision-2 form: heading, rho from .198 and .02, front
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/r7
D=$1; export D2=$D
h=$(TAG=$D timeout 900 node head.ts | sed 's/.*per pass over 40 ticks: //')
v1=$(T=300 N=16 TAG=${D//,/_}a timeout 900 node vac.ts rays | sed 's/.*lit at //')
v2=$(LIT=.02 T=300 N=16 TAG=${D//,/_}b timeout 900 node vac.ts rays | sed 's/.*lit at //')
f=$(N=32 SEEDS=2 timeout 1200 node front.ts | sed 's/.*seeds: //')
echo "$D | heading $h | rho(.198) $v1 | rho(.02) $v2 | front $f"

#!/bin/bash
# the label body's self-push at beta .1 per reading (sp.ts: field, box 24 closed, b .1, hand mass 2000, 200 ticks in windows of 40)
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
R=/tmp/claude-1000/s/682900924797/scratchpad/refraction; cd $R/scripts
for t in "$@"; do [ -s $R/data/self/sp_$t.json ] || TREAD=$t B=.1 BETA=.1 T=200 DT=40 node --max-old-space-size=900 sp.ts > $R/data/self/sp_$t.json 2>/dev/null; done

#!/bin/bash
# the derive on the copy, one reading at a time (never two at once); each G.json/.md kept as data/derive/G_<reading>.json
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
R=/tmp/claude-1000/s/682900924797/scratchpad/refraction; mkdir -p $R/data/derive
cd $R/ed
for t in "$@"; do
  [ -s $R/data/derive/G_$t.json ] && continue
  TREAD=$t node --max-old-space-size=4000 gen/derive.ts G > $R/logs/derive_$t.log 2>&1; echo "EXIT $?" >> $R/logs/derive_$t.log
  cp derivations/G.json $R/data/derive/G_$t.json; cp derivations/G.md $R/data/derive/G_$t.md
done

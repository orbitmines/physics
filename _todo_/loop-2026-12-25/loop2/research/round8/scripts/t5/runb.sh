#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /tmp/claude-1000/s/682900924797/scratchpad/r8/t5
for sd in 1 2; do for R in 8 12 16 20; do for mode in both nob; do
  o=b_R${R}_${mode}_s$sd.json; [ -s $o ] && continue
  if [ $mode = nob ]; then NOB=1 R=$R SEED=$sd NX=77 NY=33 T=300 OUT=$o node --max-old-space-size=1500 t5b.mjs > /dev/null 2> $o.err
  else R=$R SEED=$sd NX=77 NY=33 T=300 OUT=$o node --max-old-space-size=1500 t5b.mjs > /dev/null 2> $o.err; fi
done; done; done; echo done

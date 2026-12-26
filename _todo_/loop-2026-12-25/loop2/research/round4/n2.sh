#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/r4
for cfg in "XOR+XOR 0" "XOR+XOR 1" "XOR 0"; do set -- $cfg
  for s in 1 2; do LAND=darkc TH=$1 QN=$2 SEED=$s node --max-old-space-size=1500 nucr.mjs ${1}_q$2 33 S3 all 0 0 120 20 2>> n2.err & done; wait
done; echo done >> n2.err

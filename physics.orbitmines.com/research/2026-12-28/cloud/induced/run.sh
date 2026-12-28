#!/bin/bash
# the nucleus's own cloud: an intact nucleus (rules-lit) against its twin, in a vacuum whose rays carry charge ±1 at random
cd /tmp/claude-1000/s/682900924797/scratchpad/res2/physics.orbitmines.com/research/harness
D=../2026-12-28/cloud/induced; LV=$1; L=$2; TT=$3; shift 3
for th in "$@"; do for k in ${KINDS:-intact none}; do o=$D/${LV}_${th}_${k}.json; [ -f $o ] && continue
  T=../2026-12-28/cloud/$th.ray; [ $th = main ] && T=../../physics/theories/XOR+XOR.ray
  THEORY=$T KIND=$k NOLIGHT=1 LIT=.2 SCH='sign(random(x + 7.31 * i, y + 3.17 * i, z) - .5)' LEVEL=$LV ENDS=joined,joined,joined L=$L TT=$TT T0=150 OUT=$o nice -n 15 ~/.nvm/versions/node/v26.13.1/bin/node --import ../../server/ray.ts cloud.mjs > $D/${LV}_${th}_${k}.log 2>&1
done; done

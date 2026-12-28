#!/bin/bash
# the charge-pairing permutation on main 1e4b7cc1 (hand-back after the lights, parted links gone); half = 0 or 1
cd /tmp/claude-1000/s/682900924797/scratchpad/res2/physics.orbitmines.com/research/harness
D=../2026-12-28/cloud
job() { th=$1; eq=$2; o=$D/perm2/${th}_e${eq}.json; [ -f $o ] && return
  T=$D/$th.ray; [ $th = main ] && T=../../physics/theories/XOR+XOR.ray
  if [ "$eq" = none ]; then THEORY=$T NOLIGHT=1 LIT=0 LEVEL=rays L=24 TT=160 T0=60 OUT=$o nice -n 15 ~/.nvm/versions/node/v26.13.1/bin/node --import ../../server/ray.ts cloud.mjs 2> $D/perm2/${th}_e${eq}.log
  else THEORY=$T EQ=$eq ER=4,5 ET=60 NOLIGHT=1 LIT=0 LEVEL=rays L=24 TT=160 T0=60 OUT=$o nice -n 15 ~/.nvm/versions/node/v26.13.1/bin/node --import ../../server/ray.ts cloud.mjs 2> $D/perm2/${th}_e${eq}.log; fi }
list=""; for th in main r1_hpm r1_hmp r2_h00 r2_hpm r2_hmp; do for eq in none -1 1; do list="$list $th:$eq"; done; done
half=$1; i=0
for x in $list; do i=$((i+1)); [ $((i % 2)) = $half ] && job ${x%%:*} ${x##*:}; done

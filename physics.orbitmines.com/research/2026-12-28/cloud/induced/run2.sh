#!/bin/bash
# the induced cloud with the vacuum's charged rays' polarity the sign of their charge (the critic's W35: judge `pulled` so); theories by name
cd /tmp/claude-1000/s/682900924797/scratchpad/res2/physics.orbitmines.com/research/harness
D=../2026-12-28/cloud/induced; E=../2026-12-28/em; X='sign(random(x + 7.31 * i, y + 3.17 * i, z) - .5)'
for th in "$@"; do o=$D/al_$th.json; [ -f $o ] && continue
  case $th in main) T=../../physics/theories/XOR+XOR.ray;; r1_hpm) T=../2026-12-28/cloud/r1_hpm.ray;; *) T=$E/$th.ray;; esac
  THEORY=$T KIND=intact NOLIGHT=1 LIT=.2 SCH="$X" SPOL="$X" LEVEL=rays ENDS=joined,joined,joined L=24 TT=300 T0=150 OUT=$o nice -n 15 ~/.nvm/versions/node/v26.13.1/bin/node --import ../../server/ray.ts cloud.mjs > $D/al_$th.log 2>&1
done

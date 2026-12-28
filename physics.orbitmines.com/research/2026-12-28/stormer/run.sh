#!/bin/bash
cd /tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com/research/harness
D=/tmp/claude-1000/s/682900924797/scratchpad/stormer
one() { c=$1; q=$2; case $c in none) S='[]';; mono) S='[{"points":{"where":"r < 1.5"},"bright":".5","polarity":"1"}]';; dip) S='[{"points":{"where":"r < 1.5"},"bright":".5","polarity":"sign(z + .01)"}]';; esac
  SRC="$S" KIND=none EQ=$q ER=4,6 ET=30 LEVEL=rays LIT=.2 ENDS=joined,joined,joined L=24 TT=200 T0=30 OUT=$D/${c}_$q.json nice -n 15 ~/.nvm/versions/node/v26.13.1/bin/node --import ../../server/ray.ts cloud.mjs > $D/${c}_$q.log 2>&1; }
for c in none mono dip; do one $c -1 & one $c 1; wait; done

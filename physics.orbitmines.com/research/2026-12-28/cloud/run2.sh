cd /tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com/research/harness
for S in 1 2 3 4 5 6 7 8; do for K in lit nolight none; do
  X=""; [ $K = nolight ] && X=1; KK=intact; [ $K = none ] && KK=none
  SEED=$S KIND=$KK NOLIGHT=$X LIT=0 LEVEL=rays L=40 TT=300 T0=100 OUT=../2026-12-28/cloud/r_${K}_$S.json nice -n 15 /home/fadi/.nvm/versions/node/v26.13.1/bin/node --import ../../server/ray.ts cloud.mjs 2> ../2026-12-28/cloud/r_${K}_$S.log
done; done

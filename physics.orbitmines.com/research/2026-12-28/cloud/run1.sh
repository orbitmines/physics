cd /tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com/research/harness
# field, exact: intact lit by the edit, and intact left to the rules (NOLIGHT)
for K in lit nolight; do
  X=""; [ $K = nolight ] && X=1
  NOLIGHT=$X L=32 TT=160 T0=60 OUT=../2026-12-28/cloud/f_$K.json nice -n 15 /home/fadi/.nvm/versions/node/v26.13.1/bin/node --import ../../server/ray.ts cloud.mjs 2> ../2026-12-28/cloud/f_$K.log &
done
wait

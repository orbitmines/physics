#!/bin/bash
# per reading: a light train (field, x wrapped over 160), the rays' ring cavity (sound), a polarity sender and Coulomb (XOR+XOR, field)
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
R=/tmp/claude-1000/s/682900924797/scratchpad/refraction; cd $R/scripts; mkdir -p $R/data/train $R/data/cav $R/data/em
for t in "$@"; do
  [ -s $R/data/train/train_$t.json ] || TREAD=$t LV=field S=4 NP=6 X=160 XEND=closed T=200 node --max-old-space-size=800 train3.ts > $R/data/train/train_$t.json 2>/dev/null
  [ -s $R/data/cav/cav_${t}_N16.json ] || TREAD=$t N=16 NT=12 T=512 OUT=$R/data/cav/cav_${t}_N16.json node --max-old-space-size=800 cav.ts 2>/dev/null
  [ -s $R/data/em/pol_$t.json ] || TREAD=$t L=20 T=120 node --max-old-space-size=1200 pol.ts > $R/data/em/pol_$t.json 2>/dev/null
  for q in 1 -1; do [ -s $R/data/em/coul_${t}_$q.json ] || TREAD=$t L=24 R=8 QA=$q NOSTOP=1 MAXT=160 node --max-old-space-size=1200 coul.ts > $R/data/em/coul_${t}_$q.json 2>/dev/null; done
done

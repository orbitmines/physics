#!/bin/bash
# the small checks per reading, one after another: rays vacuum (box 24, 3 seeds), sound/shear (field), light pulse (field)
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
R=/tmp/claude-1000/s/682900924797/scratchpad/refraction; cd $R/scripts; mkdir -p $R/data/vac $R/data/snd $R/data/light
for t in "$@"; do
  for sd in 1 2 3; do [ -s $R/data/vac/vac_${t}_$sd.json ] || TREAD=$t N=24 TT=200 SEED=$sd node --max-old-space-size=800 vac.ts > $R/data/vac/vac_${t}_$sd.json 2>/dev/null; done
  [ -s $R/data/snd/snd_$t.json ] || TREAD=$t N=32 M=8 T=100 node --max-old-space-size=800 snd.ts > $R/data/snd/snd_$t.json 2>/dev/null
  [ -s $R/data/light/light_$t.json ] || TREAD=$t T=60 node --max-old-space-size=800 light.ts > $R/data/light/light_$t.json 2>/dev/null
done

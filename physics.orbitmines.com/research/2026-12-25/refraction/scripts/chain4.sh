#!/bin/bash
# R5 on the rays: the long vacuum (500 ticks, 3 seeds), then the dim-mass heading flux on the rays (b 1, box 32 wrapped, no twin, 24 seeds) for R5 and R0
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
R=/tmp/claude-1000/s/682900924797/scratchpad/refraction; cd $R/scripts; mkdir -p $R/data/vac500
for sd in 1 2 3; do for t in R5 R0; do [ -s $R/data/vac500/vac_${t}_$sd.json ] || TREAD=$t N=24 TT=500 SEED=$sd node --max-old-space-size=800 vac.ts > $R/data/vac500/vac_${t}_$sd.json 2>/dev/null; done; done
for t in R5 R0; do [ -s $R/data/rayflux/rf_$t.json ] || NOTWIN=1 ENDS=closed B=1 TREAD=$t L=32 T0=60 T1=200 SEEDS=$(seq -s, 1 24) node --max-old-space-size=900 rayflux.ts > $R/data/rayflux/rf_$t.json 2> $R/data/rayflux/rf_$t.err; done

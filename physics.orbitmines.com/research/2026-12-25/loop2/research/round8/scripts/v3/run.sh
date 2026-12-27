#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
H=/tmp/claude-1000/s/682900924797/scratchpad; cd $H/r8/v3
for th in "M2 $H/hyd-M2/physics.orbitmines.com/physics/theories/XOR+XOR.ray main" "A31 /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/hyd/pull31.ray pulled"; do set -- $th
  for m in mixed core neutral; do
    MIX=$m ENDS=closed W0=$H/hyd-$1/physics.orbitmines.com TH=$2 TRIALS=280 TT=100 N=16 node --max-old-space-size=600 v3.ts > c_$3_$m.json 2> c_$3_$m.err &
    MIX=$m ENDS=open W0=$H/hyd-$1/physics.orbitmines.com TH=$2 TRIALS=280 TT=500 N=24 node --max-old-space-size=700 v3.ts > o_$3_$m.json 2> o_$3_$m.err &
  done; wait
done; echo done

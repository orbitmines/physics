#!/bin/bash
# §24 two copies of the twin space, glued so neither is nearer the middle: 4 gluings x (rays, rays + hand-back: 16 coin starts; field: 8)
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
WT=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt; WT16=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt16
{ for ls in $(seq 1 16); do for g in radial interleave mirror samepts; do echo "rays $WT $g $ls c_${g}"; echo "rays $WT16 $g $ls cH_${g}"; done; done
  for ls in $(seq 1 8); do for g in radial interleave mirror samepts; do echo "field $WT $g $ls cF_${g}"; done; done; } |
  xargs -P 10 -L 1 bash -c 'LEVEL=$0 EDITOR_WT=$1 GLUE=$2 LS=$3 FRAC=4 RULESOFF=/t node copies.mjs ${4}_$3 40 13 2>/dev/null || echo FAIL $*'
echo ALLDONE

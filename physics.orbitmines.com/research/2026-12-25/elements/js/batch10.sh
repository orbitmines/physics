#!/bin/bash
# §20-21 filling: nothing lit; hand-back (elem-wt16) lets the closed spaces build their own + from the vacuum. Rays, 120 ticks.
# What fills which family, on the twin (plain and antipodal twist) and on the two copies; 8 world seeds each, radial and shuffle.
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
WT16=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt16
for ws in $(seq 1 8); do for g in radial:7 shuffle:1; do
  echo "S3x2 1 ${g%%:*} ${g##*:} $ws hF_tw1_${g%%:*}"; echo "S3x2 2 ${g%%:*} ${g##*:} $ws hF_tw2_${g%%:*}"; echo "S3x4 1 ${g%%:*} ${g##*:} $ws hF_C_${g%%:*}"
done; done | xargs -P 8 -L 1 bash -c 'LEVEL=rays EDITOR_WT='$WT16' TWIST=$1 GLUE=$2 GS=$3 WSEED=$4 NONUC=1 ABS=1 TE=0 PERV=1 RULESOFF=/t node modes.mjs ${5}_$4 240 $0 120 13 2>/dev/null || echo FAIL $*'
echo ALLDONE

#!/bin/bash
# §20-21: the copies (S3x4), twisted twins, RP3, with and without hand-back (elem-wt16 = hyd main16), on the rays and the field
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
WT=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt; WT16=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt16
jobs() {
  for ls in $(seq 1 16); do
    for tw in 1 2 10; do for g in radial:7 shuffle:1; do echo "rays $WT s3 S3x2 $tw ${g%%:*} ${g##*:} $ls r_tw${tw}_${g%%:*}"; done; done
    for tw in 1 2; do echo "rays $WT16 s3 S3x2 $tw radial 7 $ls rH_tw${tw}_radial"; done
    for g in radial:7 shuffle:1; do echo "rays $WT s3 S3x4 1 ${g%%:*} ${g##*:} $ls rC_${g%%:*}"; echo "rays $WT16 s3 S3x4 1 ${g%%:*} ${g##*:} $ls rCH_${g%%:*}"; done
    for k in S3 S3x2; do echo "rays $WT rp3 $k 1 radial 7 $ls rP_$k"; done
  done
  for ls in $(seq 1 8); do
    for g in radial:7 shuffle:1; do echo "field $WT16 s3 S3x2 1 ${g%%:*} ${g##*:} $ls fH_tw1_${g%%:*}"; echo "field $WT s3 S3x4 1 ${g%%:*} ${g##*:} $ls fC_${g%%:*}"; done
  done
}
jobs | xargs -P 10 -L 1 bash -c 'LEVEL=$0 EDITOR_WT=$1 GRAPH=$2 TWIST=$4 GLUE=$5 GS=$6 LS=$7 TE=0 PERV=1 FRAC=4 RULESOFF=/t node modes.mjs ${8}_$7 240 $3 40 13 2>/dev/null || echo FAIL $*'
echo ALLDONE

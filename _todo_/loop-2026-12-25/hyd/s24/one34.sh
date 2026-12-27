#!/bin/sh
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
tag=$1 nuc=$2 th=$3 hits=$4
export APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-A31/physics.orbitmines.com/ THEORY=$PWD/$th RULESOFF=/t CUT=off NUCW=closed SEEDS=1 SEED0=61 QN=1 SHELLR=3.6 SHELLS=50-69,100-139,200-239
[ $hits = yes ] && export MORE=24,30,36,42 MOREPOL=-1 QE=-1 EK=8
node js/rsnap.mjs $tag 52 S3 $nuc 0 0 240 4 > s24/$tag.log 2>&1

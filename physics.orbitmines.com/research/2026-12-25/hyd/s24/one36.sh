#!/bin/sh
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
k=$1 R=$2 b=$3
APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ L=24 T=${T:-120} WIN=10 node js/e2f.mjs $k $R $b > s24/E2F_${k}_${R}_${b}.json 2> s24/E2F_${k}_${R}_${b}.log

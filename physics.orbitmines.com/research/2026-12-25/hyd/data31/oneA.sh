#!/bin/sh
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
tag=$1 sp=$2 th=$3 sig=$4 kind=$5
pol=${sig%%:*}; q=${sig##*:}
if [ $th = pull ]; then A=/tmp/claude-1000/s/682900924797/scratchpad/hyd-A31/physics.orbitmines.com/; export THEORY=$PWD/pull31.ray; else A=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/; fi
export ADDW="24:$pol:$q:i >= 0;30:$pol:$q:i >= 0;36:$pol:$q:i >= 0;42:$pol:$q:i >= 0"
NUC=all; SPC=S3
case $kind in
  src) unset ADDW; export QBOX="4:$pol:$q:8:2:12" NSRC=1 NSRCB=.2; SPC=plain; NUC=none;;
  nosrc) unset ADDW; export QBOX="4:$pol:$q:8:2:12"; SPC=plain; NUC=none;;
  nsrc) export NSRC=1 NSRCB=.2;;
  addw) ;;
esac
[ $sp = none ] && NUC=none; true
env APP=$A SEEDS=1 SEED0=61 QN=1 RULESOFF=/t CUT=off SHELLS=10-29,50-69,100-119,220-239 ANG=4,10 SHELLR=3.6 node js/rsnap.mjs $tag 52 $SPC $NUC 0 0 240 4 > s24/$tag.log 2>&1

#!/bin/sh
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
tag=$1 nuc=$2 sig=$3 kind=$4
pol=${sig%%:*}; q=${sig##*:}
A=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/
H="24:$pol:$q:i >= 0;30:$pol:$q:i >= 0;36:$pol:$q:i >= 0;42:$pol:$q:i >= 0"
QN=1; [ "$nuc" = minus ] && QN=-1
E=""
case $kind in
  more) E="MORE=24,30,36,42 MOREPOL=$pol QE=$q EK=1";;
  revmore) E="MORE=24,30,36,42 MOREPOL=$pol QE=$q EK=1 THEORY=$PWD/rev31.ray";;
  addw) export ADDW="$H";;
  rev) E="THEORY=$PWD/rev31.ray";;
  src) export ADDW="$H"; E="NSRC=1 NSRCB=.2";;
  plain) E="";;
esac
env APP=$A SEEDS=1 SEED0=61 QN=$QN RULESOFF=/t CUT=off SHELLS=50-69,100-119,150-169,220-239 ANG=4,10 SHELLR=3.6 $E node js/rsnap.mjs $tag 52 S3 $nuc 0 0 240 4 > s24/$tag.log 2>&1

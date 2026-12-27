#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
S=/tmp/claude-1000/s/682900924797/scratchpad; cd $S/hyd/d2pre
eng() { case $1 in qa) echo $S/res-qa/physics.orbitmines.com;; *) echo $S/res-cv;; esac; }
cvof() { case $1 in qa|own) echo own;; *) echo $1;; esac; }
( for R in 8 12; do CV=nowown W0=$(eng nowown) L=36 R=$R B=.01 T=160 DT=10 node --max-old-space-size=1200 $S/r8/grav/settle.ts > newton_nowown_R$R.json 2> newton_nowown_R$R.err; done ) &
( for e in qa own; do CV=$(cvof $e) W0=$(eng $e) N=32 T=256 OUT=sk_$e.json node --max-old-space-size=1500 $S/r8/sk/sk.ts 2> sk_$e.err; done ) &
( for e in wasstep nowown; do CV=$(cvof $e) W0=$(eng $e) N=32 T=256 OUT=sk_$e.json node --max-old-space-size=1500 $S/r8/sk/sk.ts 2> sk_$e.err; done ) &
wait; echo done > chain2.done

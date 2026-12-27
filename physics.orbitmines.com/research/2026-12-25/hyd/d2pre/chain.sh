#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
S=/tmp/claude-1000/s/682900924797/scratchpad; cd $S/hyd/d2pre
eng() { case $1 in qa) echo $S/res-qa/physics.orbitmines.com;; *) echo $S/res-cv;; esac; }
cvof() { case $1 in qa|own) echo own;; *) echo $1;; esac; }
for e in qa own wasstep nowown; do for R in c0 A; do
  CV=$(cvof $e) W0=$(eng $e) READ=$R B=.1 BETA=.1 T=40 node --max-old-space-size=800 $S/r8/drag/pass.ts > push_${e}_$R.json 2> push_${e}_$R.err
done; done
for e in qa own wasstep nowown; do for R in 8 12; do
  CV=$(cvof $e) W0=$(eng $e) L=36 R=$R B=.01 T=160 DT=10 node --max-old-space-size=1200 $S/r8/grav/settle.ts > newton_${e}_R$R.json 2> newton_${e}_R$R.err
done; done
for e in qa own wasstep nowown; do
  CV=$(cvof $e) W0=$(eng $e) N=32 T=256 OUT=sk_$e.json node --max-old-space-size=1500 $S/r8/sk/sk.ts 2> sk_$e.err
done
echo done > chain.done

cd /tmp/claude-1000/s/682900924797/scratchpad/hyd/l2
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ L=48 X0=-8 XP=8 K=1 T=220 SETTLE=60 READ=10
one() { if [ $1 = none ]; then node l2.mjs > p_none.json 2> p_none.log; else B=$1 node l2.mjs > p_$1.json 2> p_$1.log; fi; }
(one none; one 4; one 12) &
(one 6; one 8; one 16) &
wait; echo done > run.done

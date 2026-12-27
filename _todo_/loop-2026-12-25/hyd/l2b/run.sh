cd /tmp/claude-1000/s/682900924797/scratchpad/hyd/l2b
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ SETTLE=250 T=260
(B=4 node l2b.mjs > a_4.json 2> a_4.log; B=12 node l2b.mjs > a_12.json 2> a_12.log) &
(B=8 node l2b.mjs > a_8.json 2> a_8.log; B=16 node l2b.mjs > a_16.json 2> a_16.log) &
wait; echo done > run.done

cd /tmp/claude-1000/s/682900924797/scratchpad/hyd/v2
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ L=44 X0=-18 T=200 SETTLE=60
B=8 node v2.mjs > b_8.json 2> b_8.log &
B=12 node v2.mjs > b_12.json 2> b_12.log &
node v2.mjs > b_none.json 2> b_none.log &
wait; echo done > run2.done

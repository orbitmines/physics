#!/bin/bash
# Round 2 test: the polarity ripple's decay under the bounce landing, rays (4 seeds) against field, XOR, box 64x8x8.
# Pass: field kappa within 25% of the rays'. Before the fix: field .0007 against rays .0051; after: .0058 against .0051.
# Needs the worktree with hyd's s13 LAND patch plus bounce-fix.diff; run from the r1 scratch folder (disp.ts, lib.ts).
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; mkdir -p tb
for m in 1 2; do LAND=bounce TH=XOR node --max-old-space-size=1500 disp.ts field pol 64 $m 0.5 1 40 120 > tb/field_$m.json &
  for s in 1 2 3 4; do LAND=bounce TH=XOR node --max-old-space-size=1500 disp.ts rays pol 64 $m 0.5 $s 40 120 > tb/rays_${m}_$s.json & done; wait; done
python3 - <<'PY'
import json,glob,numpy as np
def G(pat,t0,t1):
    m=np.mean([np.array(json.load(open(f))['out']) for f in glob.glob(pat)],0)[:,7]; return np.log(m[t0]/m[t1])/(t1-t0)
k1,k2=2*np.pi/64,4*np.pi/64; out={}
for lv in ['rays','field']:
    g1=G(f'tb/{lv}_1*',10,80); g2=G(f'tb/{lv}_2*',5,40); D=(g2-g1)/(k2**2-k1**2); out[lv]=g1-D*k1**2; print(lv,'kappa %.4f D %.3f'%(out[lv],D))
print('PASS' if abs(out['field']/out['rays']-1)<.25 else 'FAIL')
PY

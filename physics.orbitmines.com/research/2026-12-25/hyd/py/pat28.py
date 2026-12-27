# per reading: whole loops after each hit, l-power (l=0..4) of the cloud, and z of the cloud quadrupole against the broken loops
import json, sys, subprocess, numpy as np, os
H = '/tmp/claude-1000/s/682900924797/scratchpad/hyd/'
for n in sys.argv[1:]:
    c = subprocess.run(['python3', H + 'py/cloud27.py', n], capture_output=True, text=True, env={**os.environ, 'CA': '1'}).stdout.splitlines()
    a = subprocess.run(['python3', H + 'py/aniso27.py', n], capture_output=True, text=True).stdout.splitlines()
    W = {}; L = {}
    for line in c:
        if 'win' not in line: continue
        x = line.split(); k = int(x[3]); W.setdefault(k, []).append(int(x[5])); L.setdefault(k, []).append([float(v) for v in x[7:12]])
    z = [float(line.split('z ')[1]) for line in a if 'z ' in line and 'nan' not in line.split('z ')[1]]
    r = json.load(open(H + f'rsnap_{n}.json'))
    print(f'{n}: released/moved {[x.get("released", 0) for x in r]}/{[x.get("moved", 0) for x in r]}')
    for k in sorted(W): print(f'   win {k} whole {np.mean(W[k]):6.1f}  l-power ' + ' '.join(f'{v:.2f}' for v in np.mean(L[k], 0)))
    print(f'   z: {" ".join(f"{v:+.1f}" for v in z)}  mean {np.mean(z):+.2f}  |z|>2: {sum(abs(v) > 2 for v in z)}/{len(z)}')

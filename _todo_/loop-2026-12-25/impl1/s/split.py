# Split the worktree's diff into hunk groups by decision (views of all.diff: a hunk is in the first group whose words it has).
import subprocess, re, sys
wt, out = sys.argv[1], sys.argv[2]
d = subprocess.run(['git', '-C', wt, 'diff', '-U1', '--', 'physics.orbitmines.com/physics', 'physics.orbitmines.com/test', 'physics.orbitmines.com/interface'], capture_output=True, text=True).stdout
files = re.split(r'(?m)^(?=diff --git )', d)
groups = {'A': [r'own_ray', r'own_was', r'lit_before', r'is pushed by what it sends', r'ownFold', r'c3r', r'pushed toward where', r'by what it sends'],
          '1': [r'swing', r'against', r'landing2', r'turn_p', r'turning\(', r'CONTACT', r'contact', r'step round', r'steps round', r'share a point', r'round each other', r'wins.size'],
          '4': [r'out\.active', r'kick', r'_recoil', r'dark only', r'onto a way that is dark', r'B sends nothing'],
          '2': [r'spare', r'sends', r'next_way', r'aim', r'CLOCK', r'clock', r'stand\b', r'deciding', r'body_head\[s\] \* WAYS'],
          '5': [r'FOLD_W', r'fold_p', r'folded\(', r'qm := ', r'vx = qx', r'1 - w'],
          'r': [r'weighs', r'MASS', r'mass\[s\]', r'UNIT', r'\bge\b', r'pace', r'\bil\b', r'wh :=', r'HELD_MOST']}
parts = {k: [] for k in groups}; rest = []
for f in files:
    if not f.strip(): continue
    head, *hunks = re.split(r'(?m)^(?=@@ )', f)
    got = {}
    for h in hunks:
        changed = '\n'.join(l for l in h.splitlines() if l[:1] in '+-')
        k = next((k for k, ws in groups.items() if any(re.search(w, changed) for w in ws)), None)
        (got.setdefault(k, [])).append(h)
    for k, hs in got.items():
        (parts[k] if k else rest).append(head + ''.join(hs))
names = {'A': 'A', '1': '1-contact', '2': '2-sending-while-stepping', '4': '4-lit-way', '5': '5-motion-weighted-fold', 'r': 'r-regressions'}
for k, ps in parts.items(): open(f'{out}/{names[k]}.diff', 'w').write(''.join(ps))
open(f'{out}/unsorted.diff', 'w').write(''.join(rest))
print({names[k]: sum(p.count('\n@@ ') + p.startswith('@@') for p in ps) for k, ps in parts.items()}, 'unsorted', len(rest))

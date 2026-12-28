import json, glob, os, sys
here = os.path.dirname(os.path.abspath(__file__))
fs = sorted(glob.glob(f'{here}/*.json'))
base = {}
for f in fs:
    n = os.path.basename(f)[:-5]; d = json.load(open(f)); s = d['series']
    th, e = n.rsplit('_e', 1)
    row = lambda t: next(x for x in s if x[0] == t)
    ts = [55, 61, 80, 120, 199]
    print(f'{th:7s} e{e:5s}', '  '.join(f't{t}: q {row(t)[4]:7.0f} qin {row(t)[5]:7.0f} -in {row(t)[6]:6.0f} jl {row(t)[7]:5.0f} jnet {row(t)[3]:5.0f}' for t in ts))

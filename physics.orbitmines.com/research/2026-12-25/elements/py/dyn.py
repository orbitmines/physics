"""What the rules do with an atom of element Z: does a cloud of Z electrons' worth of - settle round the nucleus, and
does its size or shape depend on Z? Reads derived/dyn_<tag>.json (js/atom.mjs)."""
import json, os, sys, glob, numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'derived')
def summary(d):
    rows = d['rows']; T = sorted(int(t) for t in rows); te = d['env']['TE']
    put = -60 * d['Z']   # what was lit, in rays
    out = {t: rows[str(t)]['outside'] for t in T}; nuc = {t: rows[str(t)]['nuc'] for t in T}
    # the cloud's radius: the mean r of the net - outside the nucleus, where it is - at all
    rb = (np.arange(d['NB']) + .5) / d['NB'] * d['RM']
    def rmean(t):
        p = -np.array(rows[str(t)]['prof']); p = np.where(p > 0, p, 0)
        return float((p * rb).sum() / p.sum()) if p.sum() > 1e-6 else float('nan')
    return dict(put=put, out={t: out[t] for t in (te + 1, te + 4, 20, 30, 40, 60) if t in out}, nuc={t: nuc[t] for t in (te - 1, 20, 40, 60) if t in nuc},
                r={t: rmean(t) for t in (te + 1, te + 4, 20, 40) if t in out}, links=rows[str(T[-1])]['links'])
if __name__ == '__main__':
    pat = sys.argv[1] if len(sys.argv) > 1 else 'b1_'
    res = {}
    for f in sorted(glob.glob(os.path.join(D, f'dyn_{pat}*.json'))):
        tag = os.path.basename(f)[4:-5]; d = json.load(open(f)); s = summary(d); res[tag] = s
        o = s['out']; n = s['nuc']; r = s['r']
        print(f"{tag:26s} lit {s['put']:6d} | outside t7 {o.get(7, 0):8.1f} t10 {o.get(10, 0):8.1f} t20 {o.get(20, 0):7.2f} t40 {o.get(40, 0):7.3f} t60 {o.get(60, 0):7.3f} | nucleus t20 {n.get(20, 0):7.1f} t60 {n.get(60, 0):7.1f} | cloud <r> t7 {r.get(7, np.nan):.2f} t10 {r.get(10, np.nan):.2f} t20 {r.get(20, np.nan):.2f}")
    json.dump(res, open(os.path.join(D, f'dyn_summary_{pat.strip("_")}.json'), 'w'), indent=0)

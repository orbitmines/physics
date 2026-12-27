# dim-mass heading flux per reading: whole-shell totals R 6-20 at the last tick, the power-law slope of the shell total (0 = 1/R^2
# density), how much it still moved over the last 60 ticks, and isotropy: per-point excess x R^2 along axes / face / body diagonals
import json, sys, numpy as np
for f in sys.argv[1:]:
    try: d = json.load(open(f))
    except Exception: continue
    o = d['out'][-1]; p = d['out'][-2]; sh = {int(k): v for k, v in o['shell'].items()}; sp = {int(k): v for k, v in p['shell'].items()}
    R = np.array([r for r in range(6, 21)]); S = np.array([sh[r] for r in R]); sl = np.polyfit(np.log(R), np.log(S), 1)[0]
    mv = {r: (sh[r] / sp[r] - 1) * 100 for r in (6, 12, 18, 20)}
    iso = o['iso']; rr = [r for r in (8, 12, 16, 20) if str(r) in iso['axis']]
    isos = ' '.join(f"R{r}: ax {iso['axis'][str(r)]:.4f} fc {iso['face'][str(r)]:.4f} bd {iso['body'][str(r)]:.4f} (ax/bd {iso['axis'][str(r)] / iso['body'][str(r)]:.2f})" for r in rr)
    print(f"{d['TREAD']}{f.split('flux_')[-1]} t{o['t']} ρ {o['rho']:.4f} | shells R6 {sh[6]:.4f} R10 {sh[10]:.4f} R14 {sh[14]:.4f} R18 {sh[18]:.4f} R20 {sh[20]:.4f} | slope R6-20 {sl:+.3f}, R20/R6 {sh[20] / sh[6]:.3f} | moved t{p['t']}->{o['t']}: " + ' '.join(f'R{r} {v:+.1f}%' for r, v in mv.items()) + ' | ' + isos)

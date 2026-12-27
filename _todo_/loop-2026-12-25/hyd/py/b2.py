import json, glob, os
D = '/tmp/claude-1000/s/682900924797/scratchpad/hyd/s24/'
def J(f):
    try: return json.load(open(D + f))
    except Exception: return None
print('closed space at R from a b .05 source, minus the no-source twin: heading on closed ways (hx), on lattice ways (hl), content; mean of t150-200')
for g in ['24', '600']:
    for R in [6, 8, 12, 16]:
        a, o = J(f'B2_{g}_{R}_.05.json'), J(f'B2_{g}_{R}_0.json')
        if not a or not o: continue
        m = lambda d, k: sum(r[k] for r in d['rows'][-6:]) / 6
        dhx, dhl, cl, dcl = m(a, 'hx') - m(o, 'hx'), m(a, 'hl') - m(o, 'hl'), m(o, 'cl'), m(a, 'cl') - m(o, 'cl')
        print(f'  {g}-cell R {R:2}: d heading closed {dhx:+.4f}, lattice {dhl:+.4f}, per closed content {dhx / cl:+.2e} (content {cl:.1f}, its change {dcl:+.3f}); x R^2 {dhx / cl * R * R:+.2e}')
for R in [6, 8, 12, 16]:
    l = J(f'B2L_{R}.json')
    if l: print(f'  label body b .01 at R {R}: pull (t150-200) {sum(l["pull"][-6:]) / 6:+.3e} per tick (+ apart); x R^2 {sum(l["pull"][-6:]) / 6 * R * R:+.2e}')

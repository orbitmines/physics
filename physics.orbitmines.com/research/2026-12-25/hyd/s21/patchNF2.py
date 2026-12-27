import sys
BS = '\\'
N = BS + 'n'
for p in sys.argv[1:]:
    s = open(p).read()
    i = s.index("${[[.0337652429, .0856622462]")
    j = s.index("pl := mx * vx", i)
    old = s[i:j]
    assert old.endswith(".join('" + N + "')}\n") or old.endswith(".join('" + N + "')}" + N), repr(old[-40:])
    sep = old[len(old.rstrip(N + "\n")):]
    # E[min(1, |B|)] taken whole: |B| is noncentral Maxwell (mean mu, spread sg a direction); its mean below 1 is
    # (E[x^2; 0<x<1] at +mu minus at -mu) / mu, x ~ N(+-mu, sg^2), and above 1 it counts 1 - P(|B| < 1).
    em = lambda m, out: (f"am{out} := (0 - ({m})) / sg{N}bm{out} := (1 - ({m})) / sg{N}${{phi('za', 'am{out}')}}{N}${{phi('zb', 'bm{out}')}}{N}"
                         f"{out} := ({m}) * ({m}) * (zb - za) + 2 * ({m}) * sg * ({pdf_('am'+out)} - {pdf_('bm'+out)}) + sg * sg * ((zb - za) + am{out} * {pdf_('am'+out)} - bm{out} * {pdf_('bm'+out)}){N}")
    pdf_ = lambda z: "${pdf('" + z + "')}"
    new = ("sx = 1 / sg" + N + "${phi('za', 'sx - a')}" + N + "${phi('zb', '0 - sx - a')}" + N + "${phi('zc', 'sx')}" + N +
           "cdf = a > 0.0001 ? za - zb - (${pdf('sx - a')} - ${pdf('sx + a')}) / a : 2 * zc - 1 - 2 * sx * ${pdf('sx')}" + N +
           "up_ := max(real(0), 1 - cdf)" + N +
           em('mu', 'ep_') + em('0 - mu', 'en_') +
           "uu_ := 1 / (2 * sg * sg)" + N +
           "turn = (a > 0.0001 ? (ep_ - en_) / mu : 1.5957691216 * sg * (1 - (1 + uu_) * exp(0 - uu_))) + up_" + sep)
    s = s[:i] + new + s[j:]
    open(p, 'w').write(s)

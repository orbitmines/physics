import sys
BS = '\\'
for p in sys.argv[1:]:
    s = open(p).read()
    a = "sum := real(0)" + BS + "nArray.range(${STEER}).for(k => {" + BS + "nct := steer_cs[k * 2] * c1 + steer_cs[k * 2 + 1] * c2" + BS + "nst2 := max(real(0), 1 - ct * ct)" + BS + "nkc := k2 * ct" + BS + "n${phi('zd', 'kc')}\ng := exp(0 - k2 * k2 / 2) + kc * 2.5066283 * zd * exp(0 - k2 * k2 * st2 / 2)"
    assert s.count(a) == 1, p
    b = ("sum := real(0)" + BS + "nsmin := real(1)" + BS + "nArray.range(${STEER}).for(k => {" + BS + "nct := steer_cs[k * 2] * c1 + steer_cs[k * 2 + 1] * c2" + BS + "nif ct > 0 {" + BS + "nsmin = min(smin, max(real(0), 1 - ct * ct))" + BS + "n}" + BS + "n})"
         + BS + "nArray.range(${STEER}).for(k => {" + BS + "nct := steer_cs[k * 2] * c1 + steer_cs[k * 2 + 1] * c2" + BS + "nst2 := max(real(0), 1 - ct * ct)" + BS + "nkc := k2 * ct" + BS + "n${phi('zd', 'kc')}\ng := exp(0 - k2 * k2 * (1 - smin) / 2) + kc * 2.5066283 * zd * exp(0 - k2 * k2 * (st2 - smin) / 2)")
    s = s.replace(a, b)
    c = "    // THE STEERING OVER THE NOISE. B ="
    assert s.count(c) == 1, p
    s = s.replace(c, "    // (Each angle's weight is taken against the nearest angle's, exp(-k^2 (sin^2 - its least) / 2): the same shares, and where the\n    // noise is narrow beside |B| they do not all go to nought - which dropped the turn, and the ray went straight.)\n" + c)
    open(p, 'w').write(s)

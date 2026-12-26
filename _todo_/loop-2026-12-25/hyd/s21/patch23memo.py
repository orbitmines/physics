import sys
for p in sys.argv[1:]:
    s = open(p).read()
    i = s.index("        const e1 = [0, 1, 2].map(i => basis[row * 6 + i]), e2 = [0, 1, 2].map(i => basis[row * 6 + 3 + i]), cand = cands(row), got = new Set(into[row])")
    end = "        into[row] = [...got].sort((a, b) => a - b) }"
    j = s.index(end, i) + len(end)
    body = s[i:j]
    new = body.replace("cand = cands(row), got = new Set(into[row])",
        "cand = cands(row), got = new Set(into[row])\n        // points alike in shape sweep alike: the sweep is kept by the row's direction, its frame and its candidates\n        const key = [v, e1, e2, ...cand.map(([e, w]) => [e, ...w])].flat().map(x => x.toFixed(4)).join(','), was = swept.get(key)\n        if (was) { for (const e of was) got.add(e); into[row] = [...got].sort((a, b) => a - b); continue }\n        const fresh = new Set<number>()")
    new = new.replace("got.add(e) } }\n        into[row]", "fresh.add(e) } }\n        swept.set(key, fresh); for (const e of fresh) got.add(e)\n        into[row]")
    assert new != body and 'fresh.add(e)' in new
    s = s[:i] + new + s[j:]
    k = s.rindex("\n", 0, i)  # the for-line before
    a = "for (let row = base; row < R; row++) { const v = dir(row), d = (row - base) % W; if (!v || Math.hypot(...v) < 1e-6) continue\n        const e1"
    assert s.count(a) == 1, p
    s = s.replace(a, "for (let row = base; row < R; row++) { const v = dir(row), d = (row - base) % W; if (!v || Math.hypot(...v) < 1e-6) continue\n        const e1")
    b = "      // an own row is steered over the noise exactly (noise(), below): every way its choice can reach, from a fine sweep of B round it\n"
    assert s.count(b) == 1
    s = s.replace(b, b + "      const swept = new Map<string, Set<number>>()\n")
    open(p, 'w').write(s)

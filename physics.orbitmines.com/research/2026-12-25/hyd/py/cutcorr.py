import json, sys, random, itertools
# Are the rays' cuts in one tick clustered? Observed same-tick pairs of cut links sharing a point, against the same number of cuts
# placed at random among the links still uncut that tick (1000 draws).
for f in sys.argv[1:]:
    runs = json.load(open(f)); tot_o = tot_e = 0; ticks = 0; sizes = []
    for r in runs:
        L = r['links']; gone = set()
        for t in sorted(r['cutlog'], key=int):
            ks = r['cutlog'][t]; sizes.append(len(ks))
            if len(ks) > 1:
                adj = lambda a, b: len(set(L[a]) & set(L[b])) > 0
                o = sum(adj(a, b) for a, b in itertools.combinations(ks, 2))
                pool = [k for k in range(len(L)) if k not in gone]; e = 0
                for _ in range(300): s = random.sample(pool, len(ks)); e += sum(adj(a, b) for a, b in itertools.combinations(s, 2)) / 300
                tot_o += o; tot_e += e; ticks += 1
            gone |= set(ks)
    print(f, 'ticks with cuts', len(sizes), 'cuts/tick mean', round(sum(sizes) / max(1, len(sizes)), 2), 'max', max(sizes or [0]), '| same-tick pairs sharing a point: observed', tot_o, 'random', round(tot_e, 1), 'ratio', round(tot_o / max(tot_e, 1e-9), 2))

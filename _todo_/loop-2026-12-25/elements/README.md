# elements/ - files

- why.md: the findings, with references. article.md: [TODO] article paragraphs.
- Catalogue.ray.diff: the four `data "elements-*"` catalogues added to implementation/physics.ray/Catalogue.ray. They were
  made in the worktree /tmp/claude-1000/s/682900924797/scratchpad/elem-phys and generated there with
  `npx ray data elements-configurations elements-ionization elements-hf-orbitals elements-hf-basis`. Not committed.
- data/elements-*/: the generated folders (meta.json + field.f32), copied from that worktree as the pipeline wrote them.
- derived/: the analysis outputs (targets, counting, tfl, sizes, polytopes, twin_order, the dynamics runs dyn_*.json + logs).
- py/: data.py (reads data/<id>/), targets.py, counting.py, polytopes.py, twin.py, tfl.py + run_tfl.py, sizes.py, dyn.py,
  counted.py (the counted look), pics_*.py, film.py.
- js/atom.mjs: an atom of element Z on the rules (field level, CPU), batch1.sh / batch2.sh. It runs against the editor
  worktree /tmp/claude-1000/s/682900924797/scratchpad/elem-wt, which has only hyd/Field.s12.diff applied.
- pics/: the counted pictures and films. Big frame sets: ~/Desktop/orbitmines/scratch-elements-pics/.
- Second round (why.md §6–11): c/ks.c (the self-consistent Kohn–Sham–Slater atom, `gcc -O2 -o ks ks.c -lm`), py/ks.py
  (+ POL=0 for no spin polarisation), py/ks_report.py, py/pics_shells_ks.py, py/perelement.py (lens spaces, Z written into
  the twin space), py/spin.py, py/poles.py, py/poles_order.py, py/pics_poles.py; js/atom.mjs now takes PERV=1 (per-vertex
  record) and FRAC=k (light one way in k); js/batch3.sh (poles, all ways), batch4.sh (poles, one way in four), batch5.sh
  (the electron's charge ±1).
- Round two (why.md §12–15): js/modes.mjs (five gluings, coin-lit, per-vertex record on both sheets) and js/batch6.sh →
  derived/modes/*.json; py/modes.py (families, local fit, held, axis from the data) → derived/modes.json; py/modes_null.py
  (shuffle test) → derived/modes_null.json; py/pics_modes.py → pics/modes_cost_by_gluing.jpg; py/spin_split.py →
  derived/spin_split.json. The Kohn–Sham–Slater files stay as a side note only.
derived/modes/ (9.5 MB of per-run JSON) is kept outside git in ~/Desktop/orbitmines/scratch-elements-pics/derived/modes/
- Round three (why.md §16–19): py/rp3.py → derived/rp3.json (RP³ graph); js/modes.mjs GRAPH=rp3; js/batch8.sh →
  derived/modes/n_*.json (raw, large; may be cleaned like the m_* runs); py/modes2.py → derived/modes2.json; js/atom.mjs QE2/RS2
  (second electron shell) and vac/minus rows; js/batch7.sh → derived/dyn_s7_*.json; py/spin_space.py → derived/spin_space.json;
  py/film_slot.py → pics/slot_same_vs_opposite.*. The SLOT=charge reading is a scratch edit of the editor worktree's
  physics/Field.ts (elem-wt), not in any repo.
- Round four (why.md §20–23): js/modes.mjs (LEVEL=rays, EDITOR_WT, S3x4, TWIST, WSEED, ABS); js/batch9.sh, batch10.sh; raw runs
  in ~/Desktop/orbitmines/scratch-elements-pics/derived/modes/; py/twist.py → derived/twist_*.json, twist_levels.json;
  py/modes3.py → derived/modes3.json; py/copies.py → derived/copies.json; py/pics_fill.py → pics/fill_handback_twin.*.
  Engine worktree with hyd/main16.diff: /tmp/claude-1000/s/682900924797/scratchpad/elem-wt16.
- Round five (why.md §24–26): js/copies.mjs (two copies with radial, interleave, mirror and same-point gluings, own ways per
  copy-sheet vertex), js/batch11.sh → raw c_*, cH_*, cF_* in ~/Desktop/orbitmines/scratch-elements-pics/derived/modes/;
  py/copies.py (now takes tags) → derived/copies.json; py/pics_copies.py → pics/copies_mirror.*. The SLOT edit is reverted in
  elem-wt.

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

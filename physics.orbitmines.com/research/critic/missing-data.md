# Critic: reference data the laws and pictures need (2026-12-28)

`data/` holds the SPARC galaxies (curves, BTFR, images, orientation), the Milky Way (arms, bar, discs, dust), Genzel's
discs, Andromeda and the inner Solar System. Every other law's reference is a number in a string in `session/Laws.ts`.

The laws below need a dataset: a curve, a table or a spectrum to draw the reference beside the measurement. Each entry
says where the data is published. Ranked by how many laws use it.

| # | dataset | laws it serves | where published |
|---|---|---|---|
| 1 | **NIST Atomic Spectra Database**: lines, levels and ionisation energies, Z 1–118 | atoms.spectral-lines, quantum.rydberg, atoms.ionization, atoms.fine-structure, atoms.quantum-defects, atoms.helium, atoms.moseley (with 4) | Kramida, Ralchenko, Reader & NIST ASD Team, NIST ASD v5.12, https://physics.nist.gov/asd, doi:10.18434/T4W30F |
| 2 | **Hydrogen, critically compiled**: H, D and T levels and lines; 1S–2S | quantum.rydberg, atoms.isotope-shift, quantum.lamb-shift, atoms.hyperfine | Kramida 2010, At. Data Nucl. Data Tables 96, 586, doi:10.1016/j.adt.2010.05.001; Parthey et al. 2011, arXiv:1107.3101 |
| 3 | **CODATA 2022**: α, R∞, a₀, m_p/m_e, G, g−2 | every dimensionless ratio the theory must produce (em.hierarchy, particles.mass-ratio, quantum.electron-g2) | Mohr, Newell, Taylor, Tiesinga, Rev. Mod. Phys. 97, 025002 (2025), arXiv:2409.03787; https://physics.nist.gov/constants |
| 4 | **X-ray transition energies** (K, L lines) | atoms.moseley | Deslattes et al. 2003, Rev. Mod. Phys. 75, 35, doi:10.1103/RevModPhys.75.35; NIST X-ray Transition Energies DB (SRD 128) |
| 5 | **Atomic radii and polarisabilities** | atoms.radii, atoms.bohr-radius (shape across Z), chemistry.van-der-waals | Clementi, Raimondi & Reinhardt 1967, J. Chem. Phys. 47, 1300; Cordero et al. 2008, doi:10.1039/b801115j; Schwerdtfeger & Nagle 2019, doi:10.1080/00268976.2018.1535143 |
| 6 | **Ground configurations, Z 1–118** (for the Madelung exceptions) | atoms.madelung, atoms.exceptions, quantum.exclusion | NIST ASD ground states; the elements report has 20 exceptions in hand. Check they come from this table |
| 7 | **Electronegativity** (Pauling, Allen) | chemistry.electronegativity | Allen 1989, J. Am. Chem. Soc. 111, 9003; CRC Handbook |
| 8 | **Diatomic constants** (ω_e, B_e, D₀, r_e) | chemistry.h2, chemistry.vibration-rotation, chemistry.ionic | Huber & Herzberg 1979, in the NIST Chemistry WebBook (SRD 69), https://webbook.nist.gov; CCCBDB (SRD 101), https://cccbdb.nist.gov; H₂ D₀: Hölsch et al. 2019, doi:10.1103/PhysRevLett.122.103002 |
| 9 | **AME2020 masses and NUBASE2020 half-lives** | nuclear.binding, nuclear.valley, nuclear.magic-numbers, nuclear.pairing, nuclear.decay-types, nuclear.geiger-nuttall | Wang et al. 2021, Chin. Phys. C 45, 030003, doi:10.1088/1674-1137/abddaf; Kondev et al. 2021, doi:10.1088/1674-1137/abddae; https://www-nds.iaea.org/amdc |
| 10 | **Charge radii** | nuclear.range (R = r₀A^{1/3}) | Angeli & Marinova 2013, At. Data Nucl. Data Tables 99, 69, doi:10.1016/j.adt.2011.12.006 |
| 11 | **PDG 2024 Review**: masses, lifetimes, couplings, α(M_Z) | particles.*, em.vacuum-screening (running α), nuclear.deuteron, particles.neutron-lifetime | Navas et al. (PDG) 2024, Phys. Rev. D 110, 030001, doi:10.1103/PhysRevD.110.030001; https://pdg.lbl.gov |
| 12 | **COBE/FIRAS spectrum** | quantum.blackbody, gravity.cmb | Fixsen et al. 1996, arXiv:astro-ph/9605054; Fixsen 2009, arXiv:0911.1955; LAMBDA, https://lambda.gsfc.nasa.gov |
| 13 | **Planck 2018 power spectra and parameters** | gravity.cmb, gravity.structure, gravity.cosmology, gravity.a0-cosmic (H₀) | Planck Collaboration 2020, A&A 641, A6, arXiv:1807.06209; Planck Legacy Archive, https://pla.esac.esa.int |
| 14 | **CMB T(z)** | cosmology.cmb-temperature | Hurier et al. 2014, arXiv:1311.4694; Luzzi et al. 2015, arXiv:1502.07858 |
| 15 | **SN Ia distances and light-curve widths** | gravity.cosmology (q₀), cosmology.time-dilation, gravity.hubble | Pantheon+: Scolnic et al. 2022, arXiv:2112.03863; DES 5-year time dilation: White et al. 2024, arXiv:2406.05050 |
| 16 | **BAO distances** | gravity.structure | DESI DR1, arXiv:2404.03002; DESI DR2, arXiv:2503.14738 |
| 17 | **H(z) from cosmic chronometers** | gravity.hubble, gravity.cosmology | Moresco et al. 2022, Living Rev. Relativ. 25, 6, arXiv:2201.07241 |
| 18 | **Light-element abundances** | gravity.bbn | Fields et al. 2020, JCAP 03, 010, arXiv:1912.01132; PDG BBN review |
| 19 | **Strong-lensing samples** (Einstein radii against velocity dispersion) | gravity.lensing, gravity.ppn-gamma at galaxy scale | SLACS, Bolton et al. 2008, arXiv:0805.1931 |
| 20 | **Bullet Cluster lensing and X-ray maps** | gravity.bullet-cluster | Clowe et al. 2006, arXiv:astro-ph/0608407 |
| 21 | **Wide binaries from Gaia** | gravity.efe, gravity.solar-a0 (a₀ at small mass) | El-Badry, Rix & Heintz 2021, arXiv:2101.05282; analyses by Chae 2023 (arXiv:2305.04613) and Banik et al. 2024 (arXiv:2311.03436) |
| 22 | **RAR points** | gravity.rar | McGaugh, Lelli & Schombert 2016, arXiv:1609.05917. Derived from SPARC, so make it from `data/sparc-curves` plus the mass models, which `sparc-galaxies` may hold. Check |
| 23 | **Planetary ephemeris residuals** (perihelion bounds) | gravity.solar-a0, gravity.perihelion | Pitjeva & Pitjev 2013, MNRAS 432, 3431; the INPOP ephemerides (Fienga et al., IMCCE; take the current release's report) |
| 24 | **Short-range gravity limits** (α–λ exclusion curves) | gravity.no-short-push, gravity.inverse-square | Kapner et al. 2007, arXiv:hep-ph/0611184; Lee et al. 2020, arXiv:2002.11761 |
| 25 | **Binary pulsar timing** (Ṗ_b) | gravity.wave-emission | Weisberg & Huang 2016, arXiv:1606.02744 |
| 26 | **GW catalogue** (GWTC-3); GW170817 timing | gravity.waves, gravity.area-theorem, gravity.wave-emission | LVK 2023, Phys. Rev. X 13, 041039, arXiv:2111.03606; Abbott et al. 2017, arXiv:1710.05834; GWOSC, https://gwosc.org |
| 27 | **EHT shadow sizes** | gravity.horizon, gravity.photon-sphere | EHT 2019, arXiv:1906.11238; EHT 2022, doi:10.3847/2041-8213/ac6674 |
| 28 | **Bell-test data** (time-tagged) | quantum.bell, quantum.tsirelson, quantum.no-signalling | Hensen et al. 2015, arXiv:1508.05949 (4TU data); Giustina et al. 2015, doi:10.1103/PhysRevLett.115.250401; Shalm et al. 2015, doi:10.1103/PhysRevLett.115.250402 |
| 29 | **HBT g²(τ)** for thermal light and a single emitter | quantum.bunching, quantum.antibunching | Hanbury Brown & Twiss 1956, doi:10.1038/177027a0; Kimble, Dagenais & Mandel 1977, doi:10.1103/PhysRevLett.39.691 (digitise the curves) |
| 30 | **Casimir force** against separation | quantum.casimir | Lamoreaux 1997, doi:10.1103/PhysRevLett.78.5; Bressi et al. 2002, doi:10.1103/PhysRevLett.88.041804 |
| 31 | **Fluid properties** (viscosity, sound speed, heat capacity) | matter.viscosity, matter.sound, matter.heat-capacity, thermo.ideal-gas | NIST Chemistry WebBook fluid data (SRD 69) |
| 32 | **Critical exponents** | matter.phase-transitions | Pelissetto & Vicari 2002, arXiv:cond-mat/0012164 |
| 33 | **Superconducting T_c and gaps** | matter.superconductivity | NIMS SuperCon database, https://mdr.nims.go.jp |
| 34 | **Lorentz- and CPT-violation bounds** | relativity.lorentz, relativity.mansouri-sexl, relativity.isotropy, particles.cpt | Kostelecký & Russell, Rev. Mod. Phys. 83, 11, arXiv:0801.0287 (updated yearly) |
| 35 | **Equivalence-principle bounds** (η, PPN γ and β, Nordtvedt) | gravity.wep, gravity.ppn-gamma, gravity.strong-equivalence, gravity.redshift-fall | Will 2014, Living Rev. Relativ. 17, 4, arXiv:1403.7377; Touboul et al. 2022, arXiv:2209.15487; Williams, Turyshev & Boggs 2004, arXiv:gr-qc/0411113 |

## Notes

- **The theory declines an SI link.** So the data is used as *shapes and dimensionless ratios*:
  - line ratios (Balmer 1 − 1/n²), not wavelengths;
  - binding curves per nucleon against A, not MeV;
  - C(ℓ) shapes;
  - the RAR's shape and slope 4.
  Each dataset's loader should hand its ratio form to the graph.
- **Priority for the picture builder:** 1, 2, 6 and 9 serve the atoms, elements and nuclear laws that already have
  research results. 12 and 15 serve the cosmology laws. 28 and 29 serve laws with a harness today.
- **Licences:** NIST SRDs are public. AME/NUBASE, PDG, Planck PLA, LAMBDA, DESI and Pantheon+ are open. Gaia is open.
  Bell-test raw data is on the authors' repositories.

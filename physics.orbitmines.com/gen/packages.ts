/*
 * `npm run gen` (after languages.ts): every language's package, ready to publish, in the repository's languages/ - each holds
 * every theory's run (generated/<theory>/), what it needs to be built and installed, and how it is checked: a run gives the
 * world generated/README.md says it must. languages/VERSION is the version all of them carry; the release workflow
 * (.github/workflows/release.yml, written here too) builds, checks and publishes them when it changes.
 */
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { films, filmsDir, site } from './site.ts'
import { join } from 'node:path'

const here = new URL('..', import.meta.url).pathname, root = join(here, '..'), out = join(root, 'languages'), from = join(here, 'generated')
const VERSION = (() => { try { return readFileSync(join(out, 'VERSION'), 'utf8').trim() } catch { return '0.0.1-test.3' } })()
const theories = readdirSync(from, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort()
/** A theory's name as the languages let a name be: XOR+XOR is XOR_XOR. */
const id = (t: string) => t.replace(/\W/g, '_'), run = (t: string, f: string) => readFileSync(join(from, t, f), 'utf8')
const hashes = Object.fromEntries(theories.map(t => { const row = readFileSync(join(from, 'README.md'), 'utf8').split('\n').find(l => l.startsWith(`| ${t} | gives |`))!; const m = /hash \*\*(-?\d+)\*\*, (\d+) rays/.exec(row)!; return [t, { hash: +m[1], active: +m[2] }] }))
const ABOUT = 'The OrbitMines physics theories (G, XOR, XOR+XOR) as runs: each gives the same world, ray for ray, in every language.'
const files: Record<string, string> = {}
const put = (path: string, text: string) => { files[path] = text }
const readme = (name: string, install: string, use: string) => `# ${name}\n\n${ABOUT}\n\nWritten by the physics editor (physics.orbitmines.com, \`npm run gen\`) from its theories - do not edit; change the theory and generate again.\n\n## Install\n\n\`\`\`\n${install}\n\`\`\`\n\n## Run\n\n\`\`\`\n${use}\n\`\`\`\n\nEach prints the world it ends with; the same as every other language gives:\n\n| theory | hash | rays lit |\n|---|---|---|\n${theories.map(t => `| ${t} | ${hashes[t].hash} | ${hashes[t].active} |`).join('\n')}\n\nVersion ${VERSION}. MIT License.\n`

// TypeScript and JavaScript, with the WebGPU kernels: npm, @orbitmines/physics
{
  const d = 'physics.ts'
  for (const t of theories) { put(`${d}/src/${id(t)}.ts`, run(t, 'run.ts')); put(`${d}/js/${id(t)}.js`, run(t, 'run.js')); put(`${d}/wgsl/${id(t)}.wgsl`, run(t, 'run.wgsl')) }
  put(`${d}/package.json`, JSON.stringify({ name: '@orbitmines/physics', version: VERSION, description: ABOUT, license: 'MIT', type: 'module', repository: { type: 'git', url: 'git+https://github.com/orbitmines/physics.git' }, homepage: 'https://orbitmines.com/physics', engines: { node: '>=22.18' },
    bin: Object.fromEntries(theories.map(t => [`physics-${id(t).toLowerCase()}`, `js/${id(t)}.js`])), main: './index.ts', exports: { '.': './index.ts', './theorems': './theorems.ts', './notation': './notation.ts', './visuals/*': './visuals/*' }, files: ['index.ts', 'theorems.ts', 'notation.ts', 'src', 'js', 'wgsl', 'visuals', 'README.md'], scripts: { test: theories.map(t => `node js/${id(t)}.js`).join(' && ') } }, null, 2) + '\n')
  site(put, d)
  put(`${d}/README.md`, readme('@orbitmines/physics', 'npm install @orbitmines/physics', theories.map(t => `npx physics-${id(t).toLowerCase()}        # or: node src/${id(t)}.ts`).join('\n') + '\n# wgsl/<theory>.wgsl: the same kernels for WebGPU'))
}
// Python: PyPI, orbitmines-physics
{
  const d = 'physics.py', pkg = `${d}/src/orbitmines_physics`
  for (const t of theories) { put(`${pkg}/_${id(t)}.py`, run(t, 'run.py')); put(`${pkg}/${id(t)}.py`, `def main():\n    import runpy\n    runpy.run_module('orbitmines_physics._${id(t)}', run_name='__main__')\n\nif __name__ == '__main__':\n    main()\n`) }
  put(`${pkg}/__init__.py`, `"""${ABOUT}"""\n__version__ = '${VERSION}'\n`)
  put(`${d}/pyproject.toml`, `[build-system]\nrequires = ["setuptools>=68"]\nbuild-backend = "setuptools.build_meta"\n\n[project]\nname = "orbitmines-physics"\nversion = "${VERSION.replace(/-test\.(\d+)/, '.dev$1')}"\ndescription = "${ABOUT}"\nreadme = "README.md"\nlicense = "MIT"\nrequires-python = ">=3.9"\n\n[project.urls]\nHomepage = "https://orbitmines.com/physics"\n\n[project.scripts]\n${theories.map(t => `physics-${id(t).toLowerCase()} = "orbitmines_physics.${id(t)}:main"`).join('\n')}\n`)
  put(`${d}/README.md`, readme('orbitmines-physics', 'pip install orbitmines-physics', theories.map(t => `physics-${id(t).toLowerCase()}`).join('\n')))
}
// Rust: crates.io, orbitmines-physics
{
  const d = 'physics.rs'
  for (const t of theories) put(`${d}/src/bin/${id(t).toLowerCase()}.rs`, run(t, 'run.rs'))
  put(`${d}/src/lib.rs`, `//! ${ABOUT}\n//! Each theory is a program of this crate: \`cargo run --release --bin <theory>\`.\n`)
  put(`${d}/Cargo.toml`, `[package]\nname = "orbitmines-physics"\nversion = "${VERSION}"\nedition = "2021"\ndescription = "${ABOUT}"\nlicense = "MIT"\nhomepage = "https://orbitmines.com/physics"\nrepository = "https://github.com/orbitmines/physics"\nreadme = "README.md"\n\n${theories.map(t => `[[bin]]\nname = "${id(t).toLowerCase()}"\npath = "src/bin/${id(t).toLowerCase()}.rs"\n`).join('\n')}`)
  put(`${d}/README.md`, readme('orbitmines-physics (Rust)', 'cargo install orbitmines-physics', theories.map(t => `${id(t).toLowerCase()}`).join('\n')))
}
// C and C++: a Makefile each, archives on the GitHub release
for (const [d, ext, cc] of [['physics.c', 'c', 'cc'], ['physics.cpp', 'cpp', 'c++']] as const) {
  for (const t of theories) put(`${d}/${id(t)}.${ext}`, run(t, `run.${ext}`))
  put(`${d}/Makefile`, `# ${ABOUT}\nCC ?= ${cc}\nall: ${theories.map(id).join(' ')}\n${theories.map(t => `${id(t)}: ${id(t)}.${ext}\n\t$(CC) -O2 -o $@ $<`).join('\n')}\ncheck: all\n${theories.map(t => `\t./${id(t)}`).join('\n')}\nclean:\n\trm -f ${theories.map(id).join(' ')}\n.PHONY: all check clean\n`)
  put(`${d}/README.md`, readme(`OrbitMines physics (${ext === 'c' ? 'C' : 'C++'})`, 'make', theories.map(t => `./${id(t)}`).join('\n')))
}
// Java: Maven Central, com.orbitmines:physics
{
  const d = 'physics.java', src = `${d}/src/main/java/com/orbitmines/physics`
  for (const t of theories) put(`${src}/${id(t)}.java`, `package com.orbitmines.physics;\n${run(t, 'Run.java').replace('public class Run {', `public class ${id(t)} {`)}`)
  put(`${d}/pom.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.orbitmines</groupId>
  <artifactId>physics</artifactId>
  <version>${VERSION}</version>
  <name>OrbitMines physics</name>
  <description>${ABOUT}</description>
  <url>https://orbitmines.com/physics</url>
  <licenses><license><name>MIT License</name><url>https://opensource.org/licenses/MIT</url></license></licenses>
  <developers><developer><organization>OrbitMines</organization><organizationUrl>https://orbitmines.com</organizationUrl></developer></developers>
  <scm><url>https://github.com/orbitmines/physics</url><connection>scm:git:https://github.com/orbitmines/physics.git</connection></scm>
  <properties><maven.compiler.release>17</maven.compiler.release><project.build.sourceEncoding>UTF-8</project.build.sourceEncoding></properties>
  <build><plugins>
    <plugin><groupId>org.apache.maven.plugins</groupId><artifactId>maven-source-plugin</artifactId><version>3.3.1</version><executions><execution><id>sources</id><goals><goal>jar-no-fork</goal></goals></execution></executions></plugin>
    <plugin><groupId>org.apache.maven.plugins</groupId><artifactId>maven-javadoc-plugin</artifactId><version>3.11.2</version><configuration><doclint>none</doclint></configuration><executions><execution><id>javadoc</id><goals><goal>jar</goal></goals></execution></executions></plugin>
  </plugins></build>
  <profiles><profile><id>release</id><build><plugins>
    <plugin><groupId>org.apache.maven.plugins</groupId><artifactId>maven-gpg-plugin</artifactId><version>3.2.7</version><executions><execution><id>sign</id><phase>verify</phase><goals><goal>sign</goal></goals></execution></executions></plugin>
    <plugin><groupId>org.sonatype.central</groupId><artifactId>central-publishing-maven-plugin</artifactId><version>0.7.0</version><extensions>true</extensions><configuration><publishingServerId>central</publishingServerId><autoPublish>true</autoPublish></configuration></plugin>
  </plugins></build></profile></profiles>
</project>
`)
  put(`${d}/README.md`, readme('com.orbitmines:physics', '<dependency><groupId>com.orbitmines</groupId><artifactId>physics</artifactId><version>' + VERSION + '</version></dependency>', theories.map(t => `java -cp physics-${VERSION}.jar com.orbitmines.physics.${id(t)}`).join('\n')))
}
put('VERSION', VERSION + '\n')
put('README.md', `# languages\n\nEvery language's package of the theories, written by \`npm run gen\` in physics.orbitmines.com/ - do not edit.\n\n| package | registry | folder |\n|---|---|---|\n| @orbitmines/physics (TypeScript, JavaScript, WebGPU) | npm | physics.ts |\n| orbitmines-physics | PyPI | physics.py |\n| orbitmines-physics | crates.io | physics.rs |\n| com.orbitmines:physics | Maven Central | physics.java |\n| C, C++ | GitHub release | physics.c, physics.cpp |\n\nVersion ${VERSION}: change VERSION and push to main to release (.github/workflows/release.yml).\n`)

// The release: on a change of VERSION, every package built and checked against the world it must give, then published where there are credentials.
const check = (cmd: string) => theories.map(t => `          out=$(${cmd.replace(/<t>/g, id(t)).replace(/<tl>/g, id(t).toLowerCase())}); echo "$out"; echo "$out" | grep -Eq '"hash": ?${hashes[t].hash},'`).join('\n')
const workflow = `# Written by \`npm run gen\` (physics.orbitmines.com/gen/packages.ts) - do not edit.
# A push to main that changes languages/VERSION builds every package, checks each gives the world it must, keeps what it
# built, publishes to every registry whose credentials are set, and makes the GitHub release. By hand: build and check only.
name: release
on:
  push:
    branches: [main]
    paths: [languages/VERSION, .github/workflows/release.yml]
  workflow_dispatch:
permissions:
  contents: write
  id-token: write
jobs:
  typescript:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 24, registry-url: 'https://registry.npmjs.org' }
      - name: npm new enough to publish as a trusted publisher (11.5.1 or later)
        run: npm install -g npm@latest
      - name: check
        working-directory: languages/physics.ts
        run: |
${check('node js/<t>.js')}
      - run: mkdir -p out && cd languages/physics.ts && npm pack --pack-destination ../../out
      - uses: actions/upload-artifact@v4
        with: { name: typescript, path: out }
      - name: publish to npm (as a trusted publisher when npm has one for this workflow, else with NPM_TOKEN; a test version under the tag test)
        if: github.event_name == 'push'
        working-directory: languages/physics.ts
        run: |
          v=$(cat ../VERSION)
          if npm view "@orbitmines/physics@$v" version >/dev/null 2>&1; then echo "@orbitmines/physics@$v is on npm already"
          else npm publish --access public --provenance --tag $(case "$v" in *-*) echo test ;; *) echo latest ;; esac); fi
        env: { NODE_AUTH_TOKEN: '\${{ secrets.NPM_TOKEN }}' }
  python:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.12' }
      - name: check
        run: |
          pip install ./languages/physics.py
${check('physics-<tl>')}
      - run: pip install build && python -m build languages/physics.py --outdir out
      - uses: actions/upload-artifact@v4
        with: { name: python, path: out }
      - name: publish to PyPI (off for now)
        if: false
        uses: pypa/gh-action-pypi-publish@release/v1
        with: { packages-dir: out, skip-existing: true }
  rust:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: check
        working-directory: languages/physics.rs
        run: |
          cargo build --release
${check('./target/release/<tl>')}
      - name: publish to crates.io
        if: github.event_name == 'push' && env.CARGO_REGISTRY_TOKEN != ''
        working-directory: languages/physics.rs
        run: cargo publish || true
        env: { CARGO_REGISTRY_TOKEN: '\${{ secrets.CARGO_REGISTRY_TOKEN }}' }
  java:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: 21, server-id: central, server-username: MAVEN_USERNAME, server-password: MAVEN_PASSWORD, gpg-private-key: '\${{ secrets.MAVEN_GPG_PRIVATE_KEY }}', gpg-passphrase: MAVEN_GPG_PASSPHRASE }
      - name: check
        working-directory: languages/physics.java
        run: |
          mvn -B package
${check('java -cp target/classes com.orbitmines.physics.<t>')}
      - run: mkdir -p out && cp languages/physics.java/target/*.jar out/
      - uses: actions/upload-artifact@v4
        with: { name: java, path: out }
      - name: publish to Maven Central
        if: github.event_name == 'push' && env.MAVEN_USERNAME != ''
        run: |
          v=\$(cat languages/VERSION)
          if curl -sf "https://repo1.maven.org/maven2/com/orbitmines/physics/\$v/physics-\$v.pom" >/dev/null; then echo "com.orbitmines:physics:\$v is on Maven Central already"
          else mvn -B -f languages/physics.java/pom.xml -P release deploy; fi
        env: { MAVEN_USERNAME: '\${{ secrets.MAVEN_CENTRAL_USERNAME }}', MAVEN_PASSWORD: '\${{ secrets.MAVEN_CENTRAL_PASSWORD }}', MAVEN_GPG_PASSPHRASE: '\${{ secrets.MAVEN_GPG_PASSPHRASE }}' }
  native:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: check
        run: |
          for d in physics.c physics.cpp; do (cd languages/$d && make); done
${check('languages/physics.c/<t>')}
${check('languages/physics.cpp/<t>')}
      - run: mkdir -p out && for d in physics.c physics.cpp; do tar -C languages -czf out/$d.tar.gz --exclude='*.o' $d; done
      - uses: actions/upload-artifact@v4
        with: { name: native, path: out }
  release:
    needs: [typescript, python, rust, java, native]
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/download-artifact@v4
        with: { path: out, merge-multiple: true }
      - run: gh release view "v$(cat languages/VERSION)" >/dev/null 2>&1 || gh release create "v$(cat languages/VERSION)" out/* --title "v$(cat languages/VERSION)" --notes "Every language's package of the theories, as the editor wrote them." $(grep -q test languages/VERSION && echo --prerelease)
        env: { GH_TOKEN: '\${{ github.token }}' }
`
rmSync(out, { recursive: true, force: true })
for (const [path, text] of Object.entries(files)) { mkdirSync(join(out, path, '..'), { recursive: true }); writeFileSync(join(out, path), text) }
// The films are files as they are, not text: films/<id>/ → physics.ts/visuals/<id>/
for (const id of films()) { mkdirSync(join(out, 'physics.ts/visuals', id), { recursive: true }); for (const f of ['animation.webm', 'snapshot.png']) copyFileSync(join(filmsDir, id, f), join(out, 'physics.ts/visuals', id, f)) }
mkdirSync(join(root, '.github/workflows'), { recursive: true }); writeFileSync(join(root, '.github/workflows/release.yml'), workflow)
console.log(`languages/: ${Object.keys(files).length} files, version ${VERSION}`)

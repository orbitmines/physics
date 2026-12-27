const W0 = process.env.W0!
const { STATES, state } = await import(W0 + '/session/Orbitals.ts')
const per = 1.947 * 2 ** 30 / 57 ** 3 // field reals a point at 48 ways, fine 3 (gpumem.ts)
const rows = STATES.map(([n, l, m]: number[]) => { const o = state(n, l, m), box = o.box + 16; return `${n}${'spdf'[l]}${m} box ${box} ways ${o.ways} fine ${o.fine}: field ${(box ** 3 * per * (o.ways / 48) / 2 ** 30).toFixed(3)} GiB` })
console.log(rows.join('\n'))

// The rule films: each a world on a line, a few of G's rules switched on, read as a strip (session/Strip.ts, session/Paint.ts).
// Laid once from the films the repository used to draw, coin for coin; from here on they are worlds like any other.
import type { Preset } from './Session.ts'
export const FILMS: Preset[] = [
 {
  "id": "film.annihilation",
  "group": "Rules",
  "name": "Annihilation, a tick at a time",
  "about": "Two rays meet across an edge: both are gone, and the two points fold into one",
  "space": {
   "geometry": "LINE2",
   "size": [
    14,
    1,
    1
   ],
   "ends": [
    "open",
    "open",
    "open"
   ],
   "there": "x >= -5 & x <= 4"
  },
  "sources": [],
  "events": [
   {
    "tick": 0,
    "edit": {
     "do": "light",
     "points": {
      "at": [
       "-4,0,0"
      ]
     },
     "ways": "x > 0"
    }
   },
   {
    "tick": 0,
    "edit": {
     "do": "light",
     "points": {
      "at": [
       "3,0,0"
      ]
     },
     "ways": "x < 0"
    }
   }
  ],
  "seed": 1,
  "rules": [
   "/1",
   "/c"
  ],
  "look": {
   "points": "lit",
   "rays": "yes",
   "links": true,
   "dark": true,
   "folded": true,
   "exposure": false,
   "where": "",
   "history": 0,
   "strip": {
    "width": 900,
    "height": 110,
    "first": 40,
    "last": 40,
    "reads": [
     {
      "after": "/c",
      "closed": [
       1,
       1
      ],
      "frames": 40
     }
    ],
    "every": true,
    "even": true,
    "middle": false,
    "top": 0,
    "centre": 0,
    "span": 5.2,
    "behind": 0.32,
    "front": 1,
    "head": 0.97,
    "dot": 0.6,
    "line": 0.16
   }
  },
  "clock": {
   "playing": true,
   "speed": 0.6,
   "until": 6,
   "loop": 1
  }
 },
 {
  "id": "film.creation",
  "group": "Rules",
  "name": "Creation, a tick at a time",
  "about": "One point, and nothing else: along every line dark at a point, the rays a step on light",
  "space": {
   "geometry": "LINE2",
   "size": [
    34,
    1,
    1
   ],
   "ends": [
    "open",
    "open",
    "open"
   ],
   "there": "x >= -1 & x <= 0"
  },
  "sources": [],
  "events": [],
  "seed": 2,
  "rules": [
   "/1",
   "/c",
   "/2"
  ],
  "look": {
   "points": "lit",
   "rays": "yes",
   "links": true,
   "dark": true,
   "folded": true,
   "exposure": false,
   "where": "",
   "history": 0,
   "strip": {
    "width": 900,
    "height": 110,
    "first": 40,
    "last": 2,
    "reads": [
     {
      "after": "/2",
      "closed": [
       1,
       1
      ],
      "frames": 40,
      "late": true
     }
    ],
    "every": true,
    "even": false,
    "middle": true,
    "top": 0,
    "centre": -0.5,
    "span": 5.2,
    "behind": 0.32,
    "front": 1,
    "head": 0.97,
    "dot": 0.6,
    "line": 0.16
   }
  },
  "clock": {
   "playing": true,
   "speed": 0.6,
   "until": 5,
   "loop": 0.05
  }
 },
 {
  "id": "film.movement",
  "group": "Rules",
  "name": "Movement, a tick at a time",
  "about": "A ray goes straight on, one step a tick",
  "space": {
   "geometry": "LINE2",
   "size": [
    14,
    1,
    1
   ],
   "ends": [
    "open",
    "open",
    "open"
   ],
   "there": "x >= -5 & x <= 4"
  },
  "sources": [],
  "events": [
   {
    "tick": 0,
    "edit": {
     "do": "light",
     "points": {
      "at": [
       "-5,0,0"
      ]
     },
     "ways": "x > 0"
    }
   }
  ],
  "seed": 0,
  "rules": [
   "/c"
  ],
  "look": {
   "points": "lit",
   "rays": "yes",
   "links": true,
   "dark": true,
   "folded": true,
   "exposure": false,
   "where": "",
   "history": 0,
   "strip": {
    "width": 900,
    "height": 110,
    "first": 40,
    "last": 40,
    "reads": [
     {
      "after": "/c",
      "closed": [
       1,
       1
      ],
      "frames": 40
     }
    ],
    "every": true,
    "even": false,
    "middle": false,
    "top": 0,
    "centre": -0.5,
    "behind": 0.32,
    "front": 1,
    "head": 0.97,
    "dot": 0.6,
    "line": 0.16
   }
  },
  "clock": {
   "playing": true,
   "speed": 0.6,
   "until": 8,
   "loop": 1
  }
 },
 {
  "id": "film.emission",
  "group": "Rules",
  "name": "Emission, a tick at a time",
  "about": "A body lights its own rays, the ways it chooses",
  "space": {
   "geometry": "LINE2",
   "size": [
    21,
    1,
    1
   ],
   "ends": [
    "open",
    "open",
    "open"
   ],
   "there": "x >= -8 & x <= 8"
  },
  "sources": [
   {
    "name": "chooses · + - · +- · + -",
    "points": {
     "at": [
      "0,0,0"
     ]
    },
    "bright": "1",
    "plan": [
     "",
     "+",
     "-",
     "",
     "+-",
     "",
     "+",
     "-"
    ],
    "mass": 1
   }
  ],
  "events": [],
  "seed": 0,
  "rules": [
   "/c",
   "/S.1"
  ],
  "look": {
   "points": "lit",
   "rays": "yes",
   "links": true,
   "dark": true,
   "folded": true,
   "exposure": false,
   "where": "",
   "history": 0,
   "strip": {
    "width": 900,
    "height": 110,
    "first": 40,
    "last": 40,
    "reads": [
     {
      "after": "/S.1",
      "closed": [
       1,
       1
      ],
      "frames": 40
     }
    ],
    "every": true,
    "even": false,
    "middle": false,
    "top": 36,
    "centre": 0,
    "behind": 0.32,
    "front": 1,
    "head": 0.97,
    "dot": 0.6,
    "line": 0.16
   }
  },
  "clock": {
   "playing": true,
   "speed": 0.6,
   "until": 8,
   "loop": 1
  }
 },
 {
  "id": "film.transport",
  "group": "Rules",
  "name": "Transport, a tick at a time",
  "about": "A body steps along once it has earned a whole step",
  "space": {
   "geometry": "LINE2",
   "size": [
    25,
    1,
    1
   ],
   "ends": [
    "open",
    "open",
    "open"
   ],
   "there": "x >= -10 & x <= 10"
  },
  "sources": [
   {
    "name": "chooses +- · · · +-",
    "points": {
     "at": [
      "-1,0,0"
     ]
    },
    "bright": "1",
    "plan": [
     "+-",
     "",
     "",
     "",
     "+-"
    ],
    "mass": 4,
    "moves": true,
    "momentum": [
     1,
     0,
     0
    ]
   }
  ],
  "events": [],
  "seed": 0,
  "rules": [
   "/c",
   "/S.1",
   "/S.v"
  ],
  "look": {
   "points": "lit",
   "rays": "yes",
   "links": true,
   "dark": true,
   "folded": true,
   "exposure": false,
   "where": "",
   "history": 0,
   "strip": {
    "width": 900,
    "height": 110,
    "first": 40,
    "last": 40,
    "reads": [
     {
      "after": "/S.v",
      "closed": [
       1,
       1
      ],
      "frames": 40
     }
    ],
    "every": true,
    "even": false,
    "middle": false,
    "top": 36,
    "centre": 0,
    "behind": 0.32,
    "front": 1,
    "head": 0.97,
    "dot": 0.6,
    "line": 0.16
   }
  },
  "clock": {
   "playing": true,
   "speed": 0.6,
   "until": 9,
   "loop": 1
  }
 },
 {
  "id": "film.expansion",
  "group": "Space",
  "name": "Space growing from one point",
  "about": "From one point, creation makes the room it lights into",
  "space": {
   "geometry": "LINE2",
   "size": [
    33,
    1,
    1
   ],
   "ends": [
    "open",
    "open",
    "open"
   ],
   "there": "x >= 0 & x <= 0"
  },
  "sources": [],
  "events": [],
  "seed": 0,
  "rules": "all",
  "look": {
   "points": "lit",
   "rays": "yes",
   "links": true,
   "dark": true,
   "folded": true,
   "exposure": false,
   "where": "",
   "history": 0,
   "strip": {
    "width": 900,
    "height": 90,
    "first": 14,
    "last": 42,
    "reads": [
     {
      "closed": [
       1,
       1
      ],
      "frames": 14
     }
    ],
    "every": true,
    "even": false,
    "middle": false,
    "top": 0,
    "centre": 0,
    "behind": 0.32,
    "front": 1,
    "head": 0.97,
    "dot": 0.6,
    "line": 0.16
   }
  },
  "clock": {
   "playing": true,
   "speed": 1.714,
   "until": 8,
   "loop": 3
  }
 }
]

/** G^XOR's own rules, filmed as G's are: the same two strips, each ray now + or −. Opposite ones meet as G's do; alike ones turn
 * back; a dark point lights an opposite pair. */
const base = (id: string) => JSON.parse(JSON.stringify(FILMS.find(f => f.id === id)!)) as Preset
const signed = (from: string, id: string, name: string, about: string, rules: string[], signs: number[], until?: number): Preset => {
  const f = base(from); f.id = id; f.name = name; f.about = about; (f as Preset & { theory: string }).theory = 'XOR'; f.readings = { ...(f.readings ?? {}), carried: 'goes along' }; f.rules = rules
  f.events?.forEach((e, i) => { if (e.edit.do === 'light') (e.edit as { polarity?: number }).polarity = signs[i] ?? 1 })
  f.look?.strip?.reads?.forEach(r => { r.after = r.after === '/2' ? '/M.2' : r.after })
  if (until && f.clock) f.clock.until = until
  return f
}
FILMS.push(
  signed('film.annihilation', 'film.xor.opposite', 'Two opposite rays meet', 'A + and a − meet across an edge: both are gone, and the two points fold into one', ['/M.1', '/c'], [1, -1]),
  signed('film.annihilation', 'film.xor.alike', 'Two alike rays meet', 'Two + meet across an edge: both turn back the way they came', ['/M.1', '/c'], [1, 1], 11),
  signed('film.creation', 'film.xor.creation', 'A dark point lights, signed', 'Along every line dark at a point, the rays a step on light, one + and one −: what is made from nothing adds up to nothing', ['/M.1', '/c', '/M.2'], []),
)

/** G^XOR+XOR's steering (/c), on a plane: a ray with a charge (ringed) turns by the polarities of the rays beside it on its point,
 * one way round for + charge and the other for −. Only /c runs (and /S.1 where a body sends), so nothing annihilates: what is seen is the turn alone. */
const plane = (id: string, name: string, about: string, size: number, events: Preset['events'], sources: Preset['sources'], rules: string[], until: number, span?: number, centre = 0, top = 0, space?: Preset['space']): Preset => ({
  id, group: 'Rules', name, about, theory: 'XOR+XOR', readings: { carried: 'goes along' },
  space: space ?? { geometry: 'SQUARE8', size: [size, size, 1], ends: ['open', 'open', 'open'] }, sources, events, seed: 1, rules,
  look: { points: 'lit', rays: 'yes', links: true, dark: true, folded: true, exposure: false, where: '', history: 0,
    strip: { width: 900, height: 480, first: 30, last: 40, reads: [{ frames: 22, closed: [1, 1] }], every: true, ...(span ? { span, centre, top } : {}), behind: .32, front: 1, head: .97, dot: .6, line: .1 } },
  clock: { playing: true, speed: 1, until, loop: 1 },
} as Preset)
const lit = (tick: number, at: string, ways: string, polarity: number, charge: number) => ({ tick, edit: { do: 'light', points: { at: [at] }, ways, polarity, charge } }) as NonNullable<Preset['events']>[number]
FILMS.push(
  /* A: one meeting each. A + ray (no charge) crosses the charged ray's point as it arrives: + charge turns one way, − the other. */
  plane('film.steer.meet', 'A charge turns, once', 'A charged ray (ringed; gold +, cyan −) meets a ray of + polarity (red): + charge turns one way round, − charge the other', 21,
    [lit(0, '-7,4,0', 'x > .5 & y == 0', 1, 1), lit(0, '0,-3,0', 'y > .5 & x == 0', 1, 0), lit(0, '-7,-3,0', 'x > .5 & y == 0', 1, -1), lit(0, '0,-10,0', 'y > .5 & x == 0', 1, 0)],
    [], ['/c'], 16, 9, 1, .5),
  /* B: a magnet: a line of points up and down, sending + (red) to the left, now and then, so the field is a weak band; a + and a −
   * charge come down side by side from the field-free space above it and bend apart in it, as a pair does in a bubble chamber. */
  plane('film.steer.body', 'Charges by a magnet', 'A line of points sends + to the left now and then, a weak band of field; a + and a − charge come down into it side by side and bend apart, round opposite ways', 45,
    [lit(0, '-12,14,0', 'y < -.5 & x == 0', 1, 1), lit(0, '-10,14,0', 'y < -.5 & x == 0', -1, -1)],
    [{ name: 'magnet', points: { where: 'abs(x) < .5 & abs(y) < 7.5' }, bright: '.25 * (x < -.9) * (abs(y) < .1)', polarity: '1' }], ['/c', '/S.1'], 50, 22),
  /* C: two charges, + and −, through a stream of + rays going up: the stream turns them opposite ways. */
  plane('film.steer.beam', 'Two charges through a stream', 'A + and a − charge cross a stream of + rays going up: the stream turns them opposite ways round', 23,
    [lit(0, '-9,2,0', 'x > .5 & y == 0', 1, 1), lit(0, '-9,-2,0', 'x > .5 & y == 0', 1, -1), ...[-11, -10, -9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1].map(y => lit(0, `0,${y},0`, 'y > .5 & x == 0', 1, 0))],
    [], ['/c'], 16, 11),
)

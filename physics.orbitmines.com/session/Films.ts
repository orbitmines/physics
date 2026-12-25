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

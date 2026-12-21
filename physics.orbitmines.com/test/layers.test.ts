// A picture's layers (interface/Layers.ts): where its painting branches, and what kind of thing each drawing is.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { kindOf, roots } from '../interface/Layers.ts'

// The methods drawing, innermost first, as the worker reads them off the stack.
const at = (...m: string[]) => [...m].reverse()
test('the layers are what the painting branches into, below the frame', () => {
  const paths = [at('Painter.frame', 'Panel.paint', 'Panel.curve'), at('Painter.frame', 'Panel.paint', 'Panel.curve', 'Panel.dot'), at('Painter.frame', 'Panel.paint', 'Panel.axes'), at('Painter.frame', 'Panel.paint')]
  assert.deepEqual(roots(paths).sort(), ['Panel.axes', 'Panel.curve'])
})
test('a painting that draws all of it itself has no parts but its kinds', () => {
  assert.deepEqual(roots([at('Strip.frame', 'Strip.paint'), at('Strip.frame', 'Strip.paint')]), [])
})
test('a montage: the frame that counts is the innermost', () => {
  assert.deepEqual(roots([at('Joined.frame', 'Video.frame', 'Video.arrow'), at('Joined.frame', 'Video.frame', 'Video.dot')]).sort(), ['Video.arrow', 'Video.dot'])
})
test('what kind of thing a drawing is, as a person says it', () => {
  assert.equal(kindOf('a rectangle', [0, 0, 960, 720], 960, 720), 'background')
  assert.equal(kindOf('a rectangle', [10, 10, 13, 13], 960, 720), 'dots')
  assert.equal(kindOf('a rectangle', [10, 10, 200, 100], 960, 720), 'boxes')
  assert.equal(kindOf('the words “NGC 3109”', null, 960, 720), 'words')
  assert.equal(kindOf('a circle\'s line', null, 960, 720), 'circles')
  assert.equal(kindOf('a field of 40 by 40 points', null, 960, 720), 'field')
})

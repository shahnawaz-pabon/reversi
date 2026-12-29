import { expect, it } from 'vitest'
import { play } from './game'
import { WHITE } from './rules'
import { defaultSettings, newMatch, parseSaved, serialize } from './storage'

it('restores a saved match and settings', () => {
  const start = newMatch(WHITE, 'hard')
  const match = { ...start, game: play(start.game, 19) }
  const settings = { theme: 'dark', hints: false } as const
  expect(parseSaved(serialize(match, settings))).toEqual({ match, settings })
})

it.each([null, 'not json', '[]', '{"match":{"moves":[0],"level":"x","human":7},"settings":{"theme":1}}', '{"match":{"moves":"a"}}'])(
  'falls back to defaults for %s',
  (text) => expect(parseSaved(text)).toEqual({ match: newMatch(), settings: defaultSettings }),
)

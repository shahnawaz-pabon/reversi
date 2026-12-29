import { expect, it } from 'vitest'
import { fromMoves, play } from './game'
import { WHITE } from './rules'
import { defaultSettings, newMatch, parseSaved, restartMatch, serialize, undoMatch } from './storage'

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

it('undoes a restart as White, after the computer has opened again', () => {
  const start = newMatch(WHITE, 'hard')
  const match = { ...start, game: fromMoves([19, 18, 26])! }
  const restarted = restartMatch(match)
  expect(undoMatch({ ...restarted, game: play(restarted.game, 19) })).toEqual(match)
})

it('keeps nothing to undo when restarting a new or finished game', () => {
  const finished = fromMoves('e6f4e3f6g5d6e7f5c5'.match(/../g)!.map((n) => 'abcdefgh'.indexOf(n[0]!) + (Number(n[1]) - 1) * 8))!
  expect(restartMatch(newMatch())).toEqual(newMatch())
  expect(restartMatch({ ...newMatch(), game: finished })).toEqual(newMatch())
})

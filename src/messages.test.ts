import { expect, it } from 'vitest'
import { newGame, type Position } from '@/game/game'
import { BLACK, WHITE } from '@/game/rules'
import { statusText } from './messages'

const start = newGame()[0]
const status = (change: Partial<Position>) => statusText({ ...start, ...change }, BLACK)

it('says whose turn it is and explains passes', () => {
  expect(status({})).toBe('Your turn')
  expect(status({ turn: WHITE })).toBe('Computer is thinking…')
  expect(status({ turn: WHITE, passed: BLACK })).toBe('You have no move, so the computer plays again.')
  expect(status({ turn: BLACK, passed: WHITE })).toBe('The computer has no move. Play again.')
  expect(status({ turn: null })).toBe('It’s a draw. Neither side can move.')
})

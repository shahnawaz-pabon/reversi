import { describe, expect, it } from 'vitest'
import { current, newGame, play, result } from '@/game/game'
import {
  BLACK, EMPTY, WHITE, countDiscs, flipsFor, initialBoard, legalMoves, opponent, placeDisc,
  type Board, type Player,
} from '@/game/rules'
import type { Level } from '@/game/storage'
import { chooseMove, search } from './engine'

/** A small repeatable random number generator (mulberry32). */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

/** A position reached by random play with `empties` squares left, or null if the game ended first. */
function randomPosition(seed: number, empties: number) {
  const random = seeded(seed)
  let game = newGame()
  while (current(game).turn !== null) {
    const { board, turn } = current(game)
    if (board.filter((c) => c === EMPTY).length === empties) return { board, turn: turn! }
    game = play(game, chooseMove(board, turn!, 'easy', { random }))
  }
  return null
}

/** The best final lead `player` can force, by trying everything with no pruning. */
function solve(board: Board, player: Player, passed = false): number {
  const moves = legalMoves(board, player)
  if (moves.length > 0) {
    return Math.max(...moves.map((m) => -solve(placeDisc(board, m, player, flipsFor(board, m, player)), opponent(player))))
  }
  if (!passed) return -solve(board, opponent(player), true)
  const { black, white } = countDiscs(board)
  return player === BLACK ? black - white : white - black
}

function winner(black: Level, white: Level, seed: number) {
  const random = seeded(seed)
  let game = newGame()
  // A few random moves first, so that every game is different.
  for (let n = 0; current(game).turn !== null; n++) {
    const { board, turn } = current(game)
    const level = n < 6 ? 'easy' : turn === BLACK ? black : white
    game = play(game, chooseMove(board, turn!, level, { random, maxDepth: 3, timeLimit: Infinity }))
  }
  return result(current(game))!.winner
}

describe('levels', () => {
  it('easy picks among all valid moves', () => {
    const random = seeded(1)
    const seen = new Set(Array.from({ length: 80 }, () => chooseMove(initialBoard(), BLACK, 'easy', { random })))
    expect([...seen].sort()).toEqual(legalMoves(initialBoard(), BLACK).sort())
  })

  it('medium takes the most discs', () => {
    for (let seed = 0; seed < 30; seed++) {
      const position = randomPosition(seed, 30)
      if (!position) continue
      const { board, turn } = position
      const most = Math.max(...legalMoves(board, turn).map((m) => flipsFor(board, m, turn).length))
      expect(flipsFor(board, chooseMove(board, turn, 'medium'), turn)).toHaveLength(most)
    }
  })

  it('refuses to choose when there is no move', () => {
    expect(() => chooseMove(new Array(64).fill(EMPTY) as Board, WHITE, 'hard')).toThrow('No valid move')
  })
})

describe('hard', () => {
  it('finds the perfect result near the end, matching a full search', () => {
    let checked = 0
    for (let seed = 0; seed < 40; seed++) {
      const position = randomPosition(seed, 7)
      if (!position) continue
      const { board, turn } = position
      const { square, score } = search(board, turn, legalMoves(board, turn), { timeLimit: Infinity })
      const best = solve(board, turn)
      expect(score + 0).toBe(best === 0 ? 0 : Math.sign(best) * 100_000 + best * 100)
      expect(-solve(placeDisc(board, square, turn, flipsFor(board, square, turn)), opponent(turn)) + 0).toBe(best + 0)
      checked++
    }
    expect(checked).toBeGreaterThan(25)
  })

  it('stops at the time limit and leaves the board alone', () => {
    const { board, turn } = randomPosition(5, 40)!
    const copy = Object.freeze(board.slice())
    const start = performance.now()
    const { square, depth } = search(copy, turn, legalMoves(copy, turn), { timeLimit: 100 })
    expect(performance.now() - start).toBeLessThan(200)
    expect(depth).toBeGreaterThanOrEqual(3)
    expect(flipsFor(board, square, turn).length).toBeGreaterThan(0)
    expect(copy).toEqual(board)
  })

  it.each(['easy', 'medium'] as const)('beats %s at least 17 times in 20, even looking only 3 moves ahead', (rival) => {
    let wins = 0
    for (let seed = 0; seed < 10; seed++) {
      if (winner('hard', rival, seed) === BLACK) wins++
      if (winner(rival, 'hard', seed) === WHITE) wins++
    }
    expect(wins).toBeGreaterThanOrEqual(17)
  })
})

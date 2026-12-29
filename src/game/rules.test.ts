import { describe, expect, it } from 'vitest'
import {
  BLACK, EMPTY, WHITE, countDiscs, flipsFor, initialBoard, legalMoves, opponent, placeDisc, squareName,
  type Board, type Cell, type Player,
} from './rules'

const at = (name: string) => 'abcdefgh'.indexOf(name[0]!) + (Number(name[1]) - 1) * 8
const parse = (rows: string): Board =>
  [...rows.replace(/\s/g, '')].map((c): Cell => (c === 'B' ? BLACK : c === 'W' ? WHITE : EMPTY))

/** Counts every line of play to a depth. Reversi's totals are well known. */
function perft(board: Board, player: Player, depth: number, passed = false): number {
  if (depth === 0) return 1
  const moves = legalMoves(board, player)
  if (moves.length === 0) return passed ? 1 : perft(board, opponent(player), depth - 1, true)
  return moves.reduce(
    (sum, m) => sum + perft(placeDisc(board, m, player, flipsFor(board, m, player)), opponent(player), depth - 1),
    0,
  )
}

describe('rules', () => {
  it('starts with the standard four discs and Black to choose from four moves', () => {
    const board = initialBoard()
    expect([board[at('d4')], board[at('e5')]]).toEqual([WHITE, WHITE])
    expect([board[at('e4')], board[at('d5')]]).toEqual([BLACK, BLACK])
    expect(countDiscs(board)).toEqual({ black: 2, white: 2 })
    expect(legalMoves(board, BLACK).map(squareName)).toEqual(['d3', 'c4', 'f5', 'e6'])
  })

  it('flips in all eight directions at once', () => {
    const board = parse(`
      B..B..B.
      .W.W.W..
      ..WWW...
      BWW.WWWB
      ..WWW...
      .W.W.W..
      B..W..B.
      ...B....`)
    const flips = flipsFor(board, at('d4'), BLACK)
    expect(flips).toHaveLength(18)
    expect(new Set(flips).size).toBe(18)
    expect(flips.every((s) => board[s] === WHITE)).toBe(true)
  })

  it('does not wrap around the board edge', () => {
    const board = parse(`
      ......WW
      B.......
      ........ ........ ........ ........ ........ ........`)
    expect(flipsFor(board, at('f1'), BLACK)).toEqual([])
  })

  it('rejects occupied squares and moves that flip nothing', () => {
    expect(flipsFor(initialBoard(), at('d4'), BLACK)).toEqual([])
    expect(flipsFor(initialBoard(), at('a1'), BLACK)).toEqual([])
  })

  it('leaves the original board unchanged', () => {
    const board = Object.freeze(initialBoard())
    const next = placeDisc(board, at('d3'), BLACK, flipsFor(board, at('d3'), BLACK))
    expect(board).toEqual(initialBoard())
    expect(countDiscs(next)).toEqual({ black: 4, white: 1 })
  })

  it.each([[1, 4], [2, 12], [3, 56], [4, 244], [5, 1396], [6, 8200], [7, 55092]])(
    'matches the known number of games at depth %i',
    (depth, total) => expect(perft(initialBoard(), BLACK, depth)).toBe(total),
  )
})

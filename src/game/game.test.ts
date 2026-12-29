import { describe, expect, it } from 'vitest'
import { canUndo, current, fromMoves, newGame, nextTurn, play, result, toMoves, undo, type Game } from './game'
import { BLACK, EMPTY, WHITE, countDiscs, legalMoves, squareName, type Cell } from './rules'

const line = (row: string): Cell[] => {
  const cells = [...row].map((c): Cell => (c === 'B' ? BLACK : c === 'W' ? WHITE : EMPTY))
  return [...cells, ...new Array<Cell>(64 - cells.length).fill(EMPTY)]
}
const at = (name: string) => 'abcdefgh'.indexOf(name[0]!) + (Number(name[1]) - 1) * 8
const moves = (text: string) => text.match(/../g)!.map(at)

/** Plays to the end, always picking a move by a repeatable rule. */
function playOut(seed: number): Game {
  let game = newGame()
  for (let n = 0; current(game).turn !== null; n++) {
    const options = legalMoves(current(game).board, current(game).turn!)
    game = play(game, options[(n * 7 + seed) % options.length]!)
  }
  return game
}

describe('turns', () => {
  it('alternates, and ignores illegal moves', () => {
    const game = play(newGame(), at('d3'))
    expect(current(game).turn).toBe(WHITE)
    expect(play(game, at('a1'))).toBe(game)
  })

  it('passes when only the opponent has no move', () => {
    // White cannot move, but Black can take c1 from a1 over b1.
    expect(nextTurn(line('BW.'), BLACK)).toEqual({ turn: BLACK, passed: WHITE })
  })

  it('ends the game when neither side can move, even with empty squares', () => {
    expect(nextTurn(line('BB'), BLACK)).toEqual({ turn: null, passed: null })
  })

  it('handles the shortest possible game: Black wins in nine moves', () => {
    const game = fromMoves(moves('e6f4e3f6g5d6e7f5c5'))!
    expect(game).not.toBeNull()
    expect(result(current(game))).toEqual({ winner: BLACK, black: 13, white: 0 })
  })

  it('finishes every game, with passes along the way', () => {
    let passes = 0
    for (let seed = 0; seed < 60; seed++) {
      const game = playOut(seed)
      const end = current(game)
      expect(legalMoves(end.board, BLACK).length + legalMoves(end.board, WHITE).length).toBe(0)
      const { black, white } = countDiscs(end.board)
      expect(result(end)!.winner).toBe(black === white ? null : black > white ? BLACK : WHITE)
      passes += game.filter((p) => p.passed).length
      for (let i = 1; i < game.length; i++) {
        if (game[i]!.passed) expect(game[i]!.turn).toBe(game[i]!.move!.player)
      }
    }
    expect(passes).toBeGreaterThan(0)
  })
})

describe('result', () => {
  it('is null during play and reports draws', () => {
    expect(result(current(newGame()))).toBeNull()
    expect(result({ board: line('B......W'), turn: null, move: null, passed: null })!.winner).toBeNull()
  })
})

describe('undo', () => {
  it("removes the player's last move and the reply", () => {
    const start = newGame()
    const one = play(start, at('d3'))
    const two = play(one, legalMoves(current(one).board, WHITE)[0]!)
    expect(undo(two, BLACK)).toEqual(start)
    expect(undo(one, BLACK)).toEqual(start)
  })

  it('does nothing before the player has moved', () => {
    const opened = play(newGame(), at('d3'))
    expect(canUndo(opened, WHITE)).toBe(false)
    expect(undo(opened, WHITE)).toBe(opened)
  })

  it("always lands on the player's own turn, including after passes", () => {
    for (let seed = 0; seed < 60; seed++) {
      let game = playOut(seed)
      while (canUndo(game, WHITE)) {
        game = undo(game, WHITE)
        expect(current(game).turn).toBe(WHITE)
      }
    }
  })
})

describe('saving', () => {
  it('rebuilds the same game from its moves', () => {
    const game = playOut(3)
    expect(fromMoves(toMoves(game))).toEqual(game)
    expect(squareName(toMoves(game)[0]!)).toMatch(/^[a-h][1-8]$/)
  })

  it('refuses a list with an illegal move', () => {
    expect(fromMoves([at('d3'), at('a1')])).toBeNull()
    expect(fromMoves([999])).toBeNull()
  })
})

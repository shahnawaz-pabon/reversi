import {
  BLACK, countDiscs, flipsFor, initialBoard, legalMoves, opponent, placeDisc,
  type Board, type Player,
} from './rules'

export interface Position {
  readonly board: Board
  /** Whose turn it is, or null when the game is over. */
  readonly turn: Player | null
  /** The move that led here, or null at the start. */
  readonly move: { readonly square: number; readonly player: Player; readonly flips: readonly number[] } | null
  /** The player who had to pass after that move, if any. */
  readonly passed: Player | null
}

/** Every position so far, oldest first. Never empty. */
export type Game = readonly [Position, ...Position[]]

export const newGame = (): Game => [{ board: initialBoard(), turn: BLACK, move: null, passed: null }]

export const current = (game: Game): Position => game[game.length - 1]!

/** Works out who plays next, applying the pass and game-over rules. */
export function nextTurn(board: Board, justPlayed: Player): Pick<Position, 'turn' | 'passed'> {
  const rival = opponent(justPlayed)
  if (legalMoves(board, rival).length > 0) return { turn: rival, passed: null }
  if (legalMoves(board, justPlayed).length > 0) return { turn: justPlayed, passed: rival }
  return { turn: null, passed: null }
}

/** Plays a move for the side to move. Returns the same game if the move is illegal. */
export function play(game: Game, square: number): Game {
  const { board, turn } = current(game)
  if (turn === null) return game
  const flips = flipsFor(board, square, turn)
  if (flips.length === 0) return game
  const next = placeDisc(board, square, turn, flips)
  return [...game, { board: next, move: { square, player: turn, flips }, ...nextTurn(next, turn) }]
}

/** Goes back to just before `player`'s latest move. Returns the same game if they have not moved. */
export function undo(game: Game, player: Player): Game {
  for (let i = game.length - 1; i > 0; i--) {
    if (game[i]!.move?.player === player) return game.slice(0, i) as unknown as Game
  }
  return game
}

export const canUndo = (game: Game, player: Player): boolean => game.some((p) => p.move?.player === player)

export type Result = { readonly winner: Player | null; readonly black: number; readonly white: number }

/** The final result, or null while the game is still going. A null winner is a draw. */
export function result(position: Position): Result | null {
  if (position.turn !== null) return null
  const { black, white } = countDiscs(position.board)
  return { winner: black === white ? null : black > white ? BLACK : opponent(BLACK), black, white }
}

export const toMoves = (game: Game): number[] => game.flatMap((p) => (p.move ? [p.move.square] : []))

/** Rebuilds a game from its moves. Returns null if any of them is illegal. */
export function fromMoves(moves: readonly number[]): Game | null {
  let game = newGame()
  for (const square of moves) {
    const next = play(game, square)
    if (next === game) return null
    game = next
  }
  return game
}

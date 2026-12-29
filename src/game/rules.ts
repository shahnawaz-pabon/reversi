/** Reversi rules as pure functions. Squares are numbered 0-63, row by row from a1. */

export const EMPTY = 0
export const BLACK = 1
export const WHITE = 2

export type Player = typeof BLACK | typeof WHITE
export type Cell = typeof EMPTY | Player
export type Board = readonly Cell[]

export const SIZE = 8
export const SQUARES = SIZE * SIZE

export const opponent = (player: Player): Player => (player === BLACK ? WHITE : BLACK)

const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
] as const

/** For each square, the squares reached by walking to the edge in each direction. */
export const RAYS: readonly (readonly (readonly number[])[])[] = Array.from({ length: SQUARES }, (_, square) =>
  DIRECTIONS.map(([dRow, dCol]) => {
    const ray: number[] = []
    let row = Math.floor(square / SIZE) + dRow
    let col = (square % SIZE) + dCol
    while (row >= 0 && row < SIZE && col >= 0 && col < SIZE) {
      ray.push(row * SIZE + col)
      row += dRow
      col += dCol
    }
    return ray
  }).filter((ray) => ray.length > 1),
)

export function initialBoard(): Board {
  const board = new Array<Cell>(SQUARES).fill(EMPTY)
  board[27] = board[36] = WHITE // d4, e5
  board[28] = board[35] = BLACK // e4, d5
  return board
}

/** The discs that `player` would turn over by playing on `square`. Empty means the move is illegal. */
export function flipsFor(board: Board, square: number, player: Player): number[] {
  const flips: number[] = []
  if (board[square] !== EMPTY) return flips
  const rival = opponent(player)
  for (const ray of RAYS[square]!) {
    let run = 0
    while (run < ray.length && board[ray[run]!] === rival) run++
    if (run > 0 && run < ray.length && board[ray[run]!] === player) {
      for (let i = 0; i < run; i++) flips.push(ray[i]!)
    }
  }
  return flips
}

export function legalMoves(board: Board, player: Player): number[] {
  const moves: number[] = []
  for (let square = 0; square < SQUARES; square++) {
    if (board[square] === EMPTY && flipsFor(board, square, player).length > 0) moves.push(square)
  }
  return moves
}

export function placeDisc(board: Board, square: number, player: Player, flips: readonly number[]): Board {
  const next = board.slice()
  next[square] = player
  for (const flipped of flips) next[flipped] = player
  return next
}

export function countDiscs(board: Board): { black: number; white: number } {
  let black = 0
  let white = 0
  for (const cell of board) {
    if (cell === BLACK) black++
    else if (cell === WHITE) white++
  }
  return { black, white }
}

/** Board notation: columns a-h from the left, rows 1-8 from the top. */
export const squareName = (square: number): string =>
  'abcdefgh'.charAt(square % SIZE) + String(Math.floor(square / SIZE) + 1)

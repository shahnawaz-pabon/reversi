import {
  EMPTY, RAYS, SQUARES, flipsFor, legalMoves, opponent, type Board, type Cell, type Player,
} from '@/game/rules'
import type { Level } from '@/game/storage'

export interface SearchOptions {
  /** Longest a Hard move may take, in milliseconds. */
  timeLimit?: number
  maxDepth?: number
  random?: () => number
  now?: () => number
}

export const HARD_TIME_LIMIT = 800

const pick = <T>(items: readonly T[], random: () => number): T => items[Math.floor(random() * items.length)]!

/** Chooses a move for `player`, who must have at least one. */
export function chooseMove(board: Board, player: Player, level: Level, options: SearchOptions = {}): number {
  const { random = Math.random } = options
  const moves = legalMoves(board, player)
  if (moves.length === 0) throw new Error('No valid move')
  if (level === 'easy') return pick(moves, random)
  if (level === 'medium') return greedy(board, player, moves, random)
  return moves.length === 1 ? moves[0]! : search(board, player, moves, options).square
}

function greedy(board: Board, player: Player, moves: readonly number[], random: () => number): number {
  const gains = moves.map((move) => flipsFor(board, move, player).length)
  const most = Math.max(...gains)
  return pick(moves.filter((_, i) => gains[i] === most), random)
}

// --- Hard: iterative deepening minimax with alpha-beta pruning ---

/** How promising a square usually is. Used to try good moves first, which prunes more. */
const SQUARE_VALUE: readonly number[] = [
  100, -20, 10, 5, 5, 10, -20, 100,
  -20, -50, -2, -2, -2, -2, -50, -20,
  10, -2, 1, 1, 1, 1, -2, 10,
  5, -2, 1, 0, 0, 1, -2, 5,
  5, -2, 1, 0, 0, 1, -2, 5,
  10, -2, 1, 1, 1, 1, -2, 10,
  -20, -50, -2, -2, -2, -2, -50, -20,
  100, -20, 10, 5, 5, 10, -20, 100,
]

const BY_VALUE = Array.from({ length: SQUARES }, (_, square) => square)
  .sort((a, b) => SQUARE_VALUE[b]! - SQUARE_VALUE[a]!)

/** Each corner with the squares that give it away: the diagonal one, then the two on the edges. */
const CORNERS = [
  [0, 9, 1, 8],
  [7, 14, 6, 15],
  [56, 49, 57, 48],
  [63, 54, 62, 55],
] as const

const CORNER = 80
const DIAGONAL = 25
const EDGE = 12
const MOBILITY = 6
/** Any finished win beats any unfinished position. */
const WIN = 100_000

type Cells = Cell[]

function canPlay(cells: Cells, square: number, player: Player): boolean {
  const rival = opponent(player)
  for (const ray of RAYS[square]!) {
    if (cells[ray[0]!] !== rival) continue
    let i = 1
    while (i < ray.length && cells[ray[i]!] === rival) i++
    if (i < ray.length && cells[ray[i]!] === player) return true
  }
  return false
}

/** Scores an unfinished position for `player`: corners, risky squares beside them, and mobility. */
function evaluate(cells: Cells, player: Player): number {
  const rival = opponent(player)
  const side = (square: number) => (cells[square] === player ? 1 : cells[square] === rival ? -1 : 0)
  let score = 0
  for (const [corner, diagonal, edgeA, edgeB] of CORNERS) {
    if (cells[corner] !== EMPTY) score += CORNER * side(corner)
    else score -= DIAGONAL * side(diagonal) + EDGE * (side(edgeA) + side(edgeB))
  }
  for (let square = 0; square < SQUARES; square++) {
    if (cells[square] !== EMPTY) continue
    if (canPlay(cells, square, player)) score += MOBILITY
    if (canPlay(cells, square, rival)) score -= MOBILITY
  }
  return score
}

function finalScore(cells: Cells, player: Player): number {
  let lead = 0
  for (const cell of cells) if (cell !== EMPTY) lead += cell === player ? 1 : -1
  return lead === 0 ? 0 : Math.sign(lead) * WIN + lead * 100
}

class OutOfTime extends Error {}

/** Exported for tests. `depth` is the deepest fully searched level. */
export function search(
  board: Board,
  player: Player,
  moves: readonly number[],
  { timeLimit = HARD_TIME_LIMIT, maxDepth = SQUARES, now = () => performance.now() }: SearchOptions = {},
): { square: number; score: number; depth: number } {
  const cells: Cells = board.slice()
  const deadline = now() + timeLimit
  let visited = 0

  /** Plays a move on the shared board, scores what follows for `mover`, then takes it back. */
  function tryMove(square: number, flips: number[], mover: Player, depth: number, alpha: number, beta: number): number {
    const rival = opponent(mover)
    cells[square] = mover
    for (const flipped of flips) cells[flipped] = mover
    try {
      return -negamax(rival, depth - 1, -beta, -alpha, false)
    } finally {
      cells[square] = EMPTY
      for (const flipped of flips) cells[flipped] = rival
    }
  }

  function negamax(mover: Player, depth: number, alpha: number, beta: number, passed: boolean): number {
    if ((++visited & 255) === 0 && now() > deadline) throw new OutOfTime()
    let best = -Infinity
    for (const square of BY_VALUE) {
      if (cells[square] !== EMPTY) continue
      if (depth <= 0) {
        // Only checking that the mover can play before scoring the position.
        if (canPlay(cells, square, mover)) return evaluate(cells, mover)
        continue
      }
      const flips = flipsFor(cells, square, mover)
      if (flips.length === 0) continue
      best = Math.max(best, tryMove(square, flips, mover, depth, alpha, beta))
      alpha = Math.max(alpha, best)
      if (alpha >= beta) return best
    }
    if (best > -Infinity) return best
    // No move: the game is over if the rival has just passed too, otherwise pass.
    return passed ? finalScore(cells, mover) : -negamax(opponent(mover), depth, -beta, -alpha, true)
  }

  let ordered = BY_VALUE.filter((square) => moves.includes(square))
  let result = { square: ordered[0]!, score: 0, depth: 0 }
  const empties = board.filter((cell) => cell === EMPTY).length

  try {
    for (let depth = 1; depth <= Math.min(maxDepth, empties); depth++) {
      let best = -Infinity
      let bestSquare = ordered[0]!
      for (const square of ordered) {
        const score = tryMove(square, flipsFor(cells, square, player), player, depth, best, Infinity)
        if (score > best) {
          best = score
          bestSquare = square
        }
      }
      result = { square: bestSquare, score: best, depth }
      // Trying the best move first makes the next, deeper search much faster.
      ordered = [bestSquare, ...ordered.filter((square) => square !== bestSquare)]
    }
  } catch (error) {
    if (!(error instanceof OutOfTime)) throw error
  }
  return result
}

import type { Level } from '@/game/storage'
import { legalMoves, type Board, type Player } from '@/game/rules'

/** Asks the computer for a move. */
export async function requestMove(board: Board, player: Player, _level: Level, _signal: AbortSignal): Promise<number> {
  const moves = legalMoves(board, player)
  return moves[Math.floor(Math.random() * moves.length)]!
}

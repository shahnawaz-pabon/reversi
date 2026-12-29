import { result, type Position } from '@/game/game'
import { squareName, type Player } from '@/game/rules'
import type { Level } from '@/game/storage'

export const levelNames: Record<Level, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

export function resultTitle(position: Position, human: Player): string {
  const end = result(position)
  if (!end) return ''
  return end.winner === null ? 'It’s a draw' : end.winner === human ? 'You win' : 'Computer wins'
}

export function statusText(position: Position, human: Player): string {
  if (position.turn === null) return `${resultTitle(position, human)}. Neither side can move.`
  if (position.passed === human) return 'You have no move, so the computer plays again.'
  if (position.passed !== null) return 'The computer has no move. Play again.'
  return position.turn === human ? 'Your turn' : 'Computer is thinking…'
}

/** What a screen reader says after each move. */
export function announcement(position: Position, human: Player): string {
  const status = statusText(position, human)
  if (!position.move) return status
  const { player, square, flips } = position.move
  const who = player === human ? 'You' : 'Computer'
  return `${who} played ${squareName(square)}, turning ${flips.length} ${flips.length === 1 ? 'disc' : 'discs'}. ${status}`
}

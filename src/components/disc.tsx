import { cn } from 'cn'
import { BLACK, type Player } from '@/game/rules'

export const colorName = (player: Player) => (player === BLACK ? 'black' : 'white')

/** A still disc for score cards, dialogs and instructions. */
export function DiscIcon({ player, className }: { player: Player; className?: string }) {
  return (
    <span aria-hidden className={cn('face block size-7 shrink-0', player === BLACK ? 'face-black' : 'face-white', className)} />
  )
}

import { cn } from 'cn'
import { Monitor, User } from 'lucide-react'
import type { Position } from '@/game/game'
import { BLACK, countDiscs, opponent, type Player } from '@/game/rules'
import type { Level } from '@/game/storage'
import { levelNames } from '@/messages'
import { DiscIcon } from './disc'

interface ScorePanelProps {
  position: Position
  human: Player
  level: Level
}

export function ScorePanel({ position, human, level }: ScorePanelProps) {
  const { black, white } = countDiscs(position.board)
  const sides = [
    { player: human, name: 'You', detail: human === BLACK ? 'Black' : 'White', Icon: User },
    { player: opponent(human), name: 'Computer', detail: levelNames[level], Icon: Monitor },
  ]
  return (
    <section aria-label="Score" className="score">
      {sides.map(({ player, name, detail, Icon }) => (
        <div
          key={name}
          className={cn(
            'flex items-center gap-2 rounded-2xl bg-card px-2.5 py-2.5 ring-inset min-[400px]:gap-2.5 transition-shadow sm:px-4',
            position.turn === player && 'ring-3 ring-primary',
          )}
        >
          <DiscIcon player={player} className="size-5.5 min-[360px]:size-7" />
          <div className="min-w-0 leading-tight">
            <p className="flex items-center gap-1.5 font-bold">
              <Icon aria-hidden className="avatar hidden size-4 min-[440px]:block" />
              {name}
            </p>
            <p className="text-sm text-muted-foreground">{detail}</p>
          </div>
          <p className="points ml-auto text-2xl leading-none font-bold tabular-nums min-[360px]:text-4xl">
            {player === BLACK ? black : white}
            <span className="sr-only"> discs</span>
          </p>
        </div>
      ))}
    </section>
  )
}

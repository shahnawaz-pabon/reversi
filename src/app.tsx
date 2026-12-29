import { Suspense, lazy, useEffect, useState } from 'react'
import { CircleHelp, Plus, RotateCcw, Settings as SettingsIcon, Undo2 } from 'lucide-react'
import { cn } from 'cn'
import { Board } from '@/components/board'
import type { DialogName } from '@/components/dialogs'
import { LevelPicker } from '@/components/level-picker'
import { ScorePanel } from '@/components/score-panel'
import { Button } from '@/components/ui/button'
import { announcement, statusText } from '@/messages'
import { useMatch } from '@/use-match'
import { useTheme } from '@/use-theme'

const loadDialogs = () => import('@/components/dialogs')
const Dialogs = lazy(loadDialogs)

export function App() {
  const match = useMatch()
  const { position, human, level, settings, thinking, resultOpen } = match
  const [dialog, setDialog] = useState<DialogName | null>(null)
  const open = dialog ?? (resultOpen ? 'result' : null)
  // Dialogs load after the board. Once needed they stay mounted, so closing can animate.
  const [needDialogs, setNeedDialogs] = useState(false)
  if (open && !needDialogs) setNeedDialogs(true)

  useTheme(settings.theme)
  useEffect(() => {
    const timer = setTimeout(() => void loadDialogs().catch(() => {}), 1500)
    return () => clearTimeout(timer)
  }, [])

  const over = position.turn === null

  return (
    <main className="screen">
      <header className="head flex items-center gap-1">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="36" height="36" className="mr-1.5" />
        <h1 className="mr-auto text-2xl font-bold">Reversi</h1>
        <Button variant="ghost" size="icon" aria-label="How to play" title="How to play" onClick={() => setDialog('help')}>
          <CircleHelp className="size-5.5" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Settings" title="Settings" onClick={() => setDialog('settings')}>
          <SettingsIcon className="size-5.5" />
        </Button>
      </header>

      <ScorePanel position={position} human={human} />
      <LevelPicker level={level} onChange={match.changeLevel} />

      <p className={cn('status flex min-h-7 items-center text-lg leading-tight font-bold', thinking && !position.passed && 'thinking')}>
        {statusText(position, human)}
      </p>
      <p className="sr-only" role="status">{announcement(position, human)}</p>

      <div className="board-area">
        <Board position={position} human={human} hints={settings.hints} onPlay={match.playSquare} />
      </div>

      <div className="actions">
        <Button onClick={over ? match.restart : () => setDialog('new')}>
          <Plus /> {over ? 'Play again' : 'New game'}
        </Button>
        <Button variant="secondary" disabled={!match.canUndo} title={match.undoRestart ? 'Undo restart' : undefined} aria-label={match.undoRestart ? 'Undo restart' : undefined} onClick={match.undoMove}>
          <Undo2 /> Undo
        </Button>
        <Button variant="secondary" disabled={!position.move} onClick={match.restart}>
          <RotateCcw /> Restart
        </Button>
      </div>

      {needDialogs && (
        <Suspense>
          <Dialogs
            open={open}
            onOpenChange={(next) => {
              if (resultOpen) match.closeResult()
              setDialog(next)
            }}
            position={position}
            human={human}
            level={level}
            settings={settings}
            onSettings={match.changeSettings}
            onStart={match.startNew}
            onRestart={match.restart}
          />
        </Suspense>
      )}
    </main>
  )
}

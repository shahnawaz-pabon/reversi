import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { result, type Position } from '@/game/game'
import { BLACK, WHITE, opponent, type Player } from '@/game/rules'
import type { Level, Settings, Theme } from '@/game/storage'
import { levelNames, resultTitle } from '@/messages'
import { Choice } from './choice'
import { DiscIcon } from './disc'
import { HowToPlay } from './how-to-play'

export type DialogName = 'new' | 'settings' | 'help'

const SIDES = [
  { value: 'black', label: 'Black', detail: 'You move first', icon: <DiscIcon player={BLACK} /> },
  { value: 'white', label: 'White', detail: 'The computer moves first', icon: <DiscIcon player={WHITE} /> },
] as const

const LEVELS = [
  { value: 'easy', label: 'Easy', detail: 'Plays any valid move' },
  { value: 'medium', label: 'Medium', detail: 'Turns over as many discs as it can' },
  { value: 'hard', label: 'Hard', detail: 'Plans ahead and fights for corners' },
] as const

const THEMES = [
  { value: 'system', label: 'Match device' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const

function NewGameForm({ human, level, onStart }: { human: Player; level: Level; onStart: (side: Player, level: Level) => void }) {
  const [side, setSide] = useState<'black' | 'white'>(human === BLACK ? 'black' : 'white')
  const [newLevel, setNewLevel] = useState<Level>(level)
  return (
    <>
      <DialogHeader>
        <DialogTitle>New game</DialogTitle>
        <DialogDescription>This replaces the game on the board.</DialogDescription>
      </DialogHeader>
      <Choice label="Your discs" value={side} options={SIDES} onChange={setSide} />
      <Choice label="Computer level" value={newLevel} options={LEVELS} onChange={setNewLevel} />
      <DialogFooter>
        <Button onClick={() => onStart(side === 'black' ? BLACK : WHITE, newLevel)}>Start game</Button>
      </DialogFooter>
    </>
  )
}

function SettingsForm({ settings, onChange }: { settings: Settings; onChange: (change: Partial<Settings>) => void }) {
  return (
    <>
      <DialogHeader>
        <DialogTitle>Settings</DialogTitle>
        <DialogDescription>Saved on this device.</DialogDescription>
      </DialogHeader>
      <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-xl bg-muted px-3 py-2">
        <span className="leading-tight">
          Move hints
          <span className="block text-sm text-muted-foreground">Mark the squares you can play</span>
        </span>
        <Switch checked={settings.hints} onCheckedChange={(hints) => onChange({ hints })} />
      </label>
      <Choice<Theme> label="Theme" value={settings.theme} options={THEMES} onChange={(theme) => onChange({ theme })} />
    </>
  )
}

function GameOver({ position, human, level, onAgain, onChange }: {
  position: Position
  human: Player
  level: Level
  onAgain: () => void
  onChange: () => void
}) {
  const end = result(position)
  if (!end) return null
  const scores = [
    { name: 'You', player: human },
    { name: `Computer (${levelNames[level]})`, player: opponent(human) },
  ]
  return (
    <>
      <DialogHeader>
        <DialogTitle>{resultTitle(position, human)}</DialogTitle>
        <DialogDescription>
          {end.winner === null
            ? 'You finished with the same number of discs.'
            : `${end.winner === human ? 'You' : 'The computer'} finished ${Math.abs(end.black - end.white)} ${Math.abs(end.black - end.white) === 1 ? 'disc' : 'discs'} ahead.`}
        </DialogDescription>
      </DialogHeader>
      <dl className="grid grid-cols-2 gap-2.5">
        {scores.map(({ name, player }) => (
          <div key={name} className="grid justify-items-center gap-2 rounded-xl bg-muted p-4 text-center">
            <DiscIcon player={player} className="size-12" />
            <dt className="text-sm">{name}</dt>
            <dd className="text-5xl font-bold tabular-nums">{player === BLACK ? end.black : end.white}</dd>
          </div>
        ))}
      </dl>
      <DialogFooter>
        <Button variant="outline" onClick={onChange}>Change side or level</Button>
        <Button onClick={onAgain}>Play again</Button>
      </DialogFooter>
    </>
  )
}

interface DialogsProps {
  open: DialogName | 'result' | null
  onOpenChange: (open: DialogName | null) => void
  position: Position
  human: Player
  level: Level
  settings: Settings
  onSettings: (change: Partial<Settings>) => void
  onStart: (side: Player, level: Level) => void
  onRestart: () => void
}

export default function Dialogs(props: DialogsProps) {
  const { open, onOpenChange, position, human, level, settings, onSettings, onStart, onRestart } = props
  const close = () => onOpenChange(null)
  const dialog = (name: DialogName | 'result', content: React.ReactNode) => (
    <Dialog open={open === name} onOpenChange={(isOpen) => { if (!isOpen) close() }}>
      <DialogContent>{content}</DialogContent>
    </Dialog>
  )
  return (
    <>
      {dialog('new', <NewGameForm human={human} level={level} onStart={(s, l) => { onStart(s, l); close() }} />)}
      {dialog('settings', <SettingsForm settings={settings} onChange={onSettings} />)}
      {dialog('help', <HowToPlay />)}
      {dialog('result', (
        <GameOver
          position={position}
          human={human}
          level={level}
          onAgain={() => { onRestart(); close() }}
          onChange={() => onOpenChange('new')}
        />
      ))}
    </>
  )
}

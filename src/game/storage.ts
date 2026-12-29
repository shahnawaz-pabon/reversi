import { canUndo, current, fromMoves, newGame, toMoves, undo, type Game } from './game'
import { BLACK, WHITE, type Player } from './rules'

export type Level = 'easy' | 'medium' | 'hard'
export type Theme = 'system' | 'light' | 'dark'

export interface Match {
  readonly game: Game
  readonly human: Player
  readonly level: Level
  /** The unfinished game that Restart cleared, so Undo can bring it back. Not saved. */
  readonly cleared?: Game
}

export interface Settings {
  readonly theme: Theme
  readonly hints: boolean
}

const KEY = 'reversi'

export const newMatch = (human: Player = BLACK, level: Level = 'medium'): Match => ({ game: newGame(), human, level })

/** Starts again with the same side and level. */
export const restartMatch = ({ game, human, level }: Match): Match => {
  const fresh = newMatch(human, level)
  return game.length > 1 && current(game).turn !== null ? { ...fresh, cleared: game } : fresh
}

export const undoesRestart = ({ game, human, cleared }: Match): boolean =>
  cleared !== undefined && !canUndo(game, human)

/** Takes back the player's last move or, before their first move, a restart. */
export const undoMatch = (match: Match): Match => {
  const { game, human, level, cleared } = match
  if (cleared && undoesRestart(match)) return { game: cleared, human, level }
  return { ...match, game: undo(game, human) }
}

export const defaultSettings: Settings = { theme: 'system', hints: true }

const LEVELS: readonly unknown[] = ['easy', 'medium', 'hard'] satisfies Level[]
const THEMES: readonly unknown[] = ['system', 'light', 'dark'] satisfies Theme[]

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

/** Reads saved text, falling back to defaults for anything missing or invalid. */
export function parseSaved(text: string | null): { match: Match; settings: Settings } {
  let saved: unknown
  try {
    saved = JSON.parse(text ?? 'null')
  } catch {
    saved = null
  }
  const root = isRecord(saved) ? saved : {}
  const s = isRecord(root.settings) ? root.settings : {}
  const m = isRecord(root.match) ? root.match : {}
  const fresh = newMatch(
    m.human === WHITE ? WHITE : BLACK,
    LEVELS.includes(m.level) ? (m.level as Level) : 'medium',
  )
  const moves = Array.isArray(m.moves) && m.moves.every((n) => Number.isInteger(n)) ? (m.moves as number[]) : []
  return {
    match: { ...fresh, game: fromMoves(moves) ?? fresh.game },
    settings: {
      theme: THEMES.includes(s.theme) ? (s.theme as Theme) : defaultSettings.theme,
      hints: typeof s.hints === 'boolean' ? s.hints : defaultSettings.hints,
    },
  }
}

export const serialize = (match: Match, settings: Settings): string =>
  JSON.stringify({ match: { human: match.human, level: match.level, moves: toMoves(match.game) }, settings })

// Storage can be blocked, for example in private windows. The game still works without it.
export function load() {
  try {
    return parseSaved(localStorage.getItem(KEY))
  } catch {
    return parseSaved(null)
  }
}

export function save(match: Match, settings: Settings): void {
  try {
    localStorage.setItem(KEY, serialize(match, settings))
  } catch {
    // Nothing useful to do: play continues, unsaved.
  }
}

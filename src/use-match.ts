import { useEffect, useMemo, useState } from 'react'
import { requestMove } from '@/ai/client'
import { canUndo, current, play } from '@/game/game'
import type { Player } from '@/game/rules'
import { load, newMatch, restartMatch, save, undoMatch, undoesRestart, type Level, type Match, type Settings } from '@/game/storage'

/** The computer waits at least this long, so its replies are easy to follow. */
export const THINKING_DELAY = 500
/** Time for the last discs to turn over before the result appears. */
const GAME_OVER_DELAY = 1100

export function useMatch() {
  const [saved] = useState(load)
  const [match, setMatch] = useState<Match>(saved.match)
  const [settings, setSettings] = useState<Settings>(saved.settings)
  /** The finished game whose result has been shown or dismissed. */
  const [seenGame, setSeenGame] = useState<Match['game'] | null>(
    current(saved.match.game).turn === null ? saved.match.game : null,
  )
  const [resultOpen, setResultOpen] = useState(false)

  const { game, human, level } = match
  const position = current(game)
  const thinking = position.turn !== null && position.turn !== human

  useEffect(() => save(match, settings), [match, settings])

  // The computer's turn. Undo, restart and new games change `game`, which cancels the request.
  useEffect(() => {
    const { board, turn } = current(game)
    if (turn === null || turn === human) return
    const cancel = new AbortController()
    const delay = new Promise((resolve) => setTimeout(resolve, THINKING_DELAY))
    Promise.all([requestMove(board, turn, level, cancel.signal), delay]).then(
      ([square]) => {
        if (!cancel.signal.aborted) setMatch((m) => (m.game === game ? { ...m, game: play(game, square) } : m))
      },
      (error: unknown) => {
        if (!cancel.signal.aborted) console.error('The computer could not move', error)
      },
    )
    return () => cancel.abort()
  }, [game, human, level])

  const showResult = position.turn === null && game !== seenGame
  useEffect(() => {
    if (!showResult) return
    const timer = setTimeout(() => {
      setSeenGame(game)
      setResultOpen(true)
    }, GAME_OVER_DELAY)
    return () => clearTimeout(timer)
  }, [showResult, game])

  const actions = useMemo(
    () => ({
      playSquare: (square: number) =>
        setMatch((m) => (current(m.game).turn === m.human ? { ...m, game: play(m.game, square) } : m)),
      undoMove: () => setMatch(undoMatch),
      restart: () => setMatch(restartMatch),
      startNew: (side: Player, newLevel: Level) => setMatch(newMatch(side, newLevel)),
      changeLevel: (newLevel: Level) => setMatch((m) => ({ ...m, level: newLevel })),
      closeResult: () => setResultOpen(false),
      changeSettings: (change: Partial<Settings>) => setSettings((s) => ({ ...s, ...change })),
    }),
    [],
  )

  const undoRestart = undoesRestart(match)
  return {
    ...match, position, thinking, settings, resultOpen, undoRestart,
    canUndo: undoRestart || canUndo(game, human),
    ...actions,
  }
}

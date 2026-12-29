// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from '@/app'
import { play, newGame, current } from '@/game/game'
import { BLACK, legalMoves } from '@/game/rules'
import { serialize, newMatch, defaultSettings } from '@/game/storage'

/** The computer's reply is held until a test releases it. */
const requests: { level: string; board: readonly number[]; signal: AbortSignal; reply: (square: number) => void }[] = []
vi.mock('@/ai/client', () => ({
  requestMove: (board: readonly number[], _p: number, level: string, signal: AbortSignal) =>
    new Promise<number>((reply) => requests.push({ level, board, signal, reply })),
}))

function open(saved?: string) {
  localStorage.clear()
  if (saved) localStorage.setItem('reversi', saved)
  render(<App />)
}

const square = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name},`) })
const button = (name: string) => screen.getByRole('button', { name })

beforeEach(() => {
  requests.length = 0
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
})
afterEach(cleanup)

it('plays a move, updates the score and lets the computer reply after the delay', async () => {
  open()
  expect(square('d3')).toHaveAccessibleName('d3, empty, valid move')
  const started = performance.now()
  fireEvent.click(square('d3'))
  expect(square('d3')).toHaveAccessibleName('d3, black, last move')
  expect(screen.getByRole('status')).toHaveTextContent('You played d3, turning 1 disc. Computer is thinking…')
  requests.at(-1)!.reply(18)
  await waitFor(() => expect(square('c3')).toHaveAccessibleName('c3, white, last move'))
  expect(performance.now() - started).toBeGreaterThan(480)
  expect(screen.getByRole('status')).toHaveTextContent('Your turn')
})

it("shows no moves to play during the computer's turn, and ignores clicks", async () => {
  open()
  fireEvent.click(square('d3'))
  expect(screen.queryAllByRole('button', { name: /valid move/ })).toHaveLength(0)
  const before = localStorage.getItem('reversi')
  fireEvent.click(square('c3'))
  expect(localStorage.getItem('reversi')).toBe(before)
})

it('cancels the pending reply on undo', async () => {
  open()
  fireEvent.click(square('d3'))
  const pending = requests.at(-1)!
  fireEvent.click(button('Undo'))
  expect(pending.signal.aborted).toBe(true)
  pending.reply(18)
  await act(() => new Promise((r) => setTimeout(r, 600)))
  expect(square('d3')).toHaveAccessibleName('d3, empty, valid move')
  expect(button('Undo')).toBeDisabled()
})

it('moves around the board with the arrow keys and plays with Enter', async () => {
  open()
  const user = userEvent.setup()
  square('d3').focus()
  await user.keyboard('{ArrowLeft}{ArrowDown}')
  expect(square('c4')).toHaveFocus()
  await user.keyboard('{Enter}')
  expect(square('c4')).toHaveAccessibleName('c4, black, last move')
})

it('starts a game as White from the dialog, with the computer moving first', async () => {
  open()
  const user = userEvent.setup()
  await user.click(button('New game'))
  const dialog = await screen.findByRole('dialog', { name: 'New game' })
  await user.click(within(dialog).getByRole('radio', { name: /White/ }))
  await user.click(within(dialog).getByRole('radio', { name: /Hard/ }))
  await user.click(within(dialog).getByRole('button', { name: 'Start game' }))
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Computer is thinking…'))
  expect(JSON.parse(localStorage.getItem('reversi')!).match).toEqual({ human: 2, level: 'hard', moves: [] })
})

it('resumes a saved game, then shows the result and restarts', async () => {
  // The shortest game: Black wins in nine moves. Everything but the last move is saved.
  const moves = 'e6f4e3f6g5d6e7f5'.match(/../g)!.map((n) => 'abcdefgh'.indexOf(n[0]!) + (Number(n[1]) - 1) * 8)
  const game = moves.reduce(play, newGame())
  expect(legalMoves(current(game).board, BLACK)).toContain(34)
  open(serialize({ ...newMatch(), game }, defaultSettings))
  fireEvent.click(square('c5'))
  const dialog = await screen.findByRole('dialog', { name: 'You win' }, { timeout: 3000 })
  expect(dialog).toHaveTextContent('You finished 13 discs ahead.')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Play again' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(square('d3')).toHaveAccessibleName('d3, empty, valid move')
})

it('explains how to play, and hides hints when asked', async () => {
  open()
  const user = userEvent.setup()
  await user.click(button('How to play'))
  expect(await screen.findByRole('dialog', { name: 'How to play' })).toHaveTextContent('Black moves first.')
  await user.keyboard('{Escape}')
  expect(document.querySelectorAll('.pocket .hint')).toHaveLength(4)
  await user.click(button('Settings'))
  await user.click(await screen.findByRole('switch', { name: /Move hints/ }))
  expect(document.querySelectorAll('.pocket .hint')).toHaveLength(0)
})

it('brings back an unfinished game when a restart is undone', async () => {
  open()
  fireEvent.click(square('d3'))
  requests.at(-1)!.reply(18)
  await waitFor(() => expect(square('c3')).toHaveAccessibleName('c3, white, last move'))
  const before = localStorage.getItem('reversi')

  fireEvent.click(button('Restart'))
  expect(square('d3')).toHaveAccessibleName('d3, empty, valid move')
  fireEvent.click(button('Undo restart'))
  expect(localStorage.getItem('reversi')).toBe(before)
  expect(square('c3')).toHaveAccessibleName('c3, white, last move')

  // Undo then goes back to taking back moves.
  fireEvent.click(button('Undo'))
  expect(button('Undo')).toBeDisabled()
})

it('changes the level from the main screen without losing the game', async () => {
  open()
  fireEvent.click(square('d3'))
  const pending = requests.at(-1)!
  await userEvent.click(screen.getByRole('radio', { name: 'Hard' }))
  // The computer was thinking, so it starts again at the new level.
  expect(pending.signal.aborted).toBe(true)
  expect(requests.at(-1)!.level).toBe('hard')
  expect(JSON.parse(localStorage.getItem('reversi')!).match).toEqual({ human: 1, level: 'hard', moves: [19] })
})

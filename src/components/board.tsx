import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import type { Position } from '@/game/game'
import { EMPTY, SIZE, WHITE, legalMoves, squareName, type Player } from '@/game/rules'
import { colorName } from './disc'

const LINES = Array.from({ length: SIZE }, (_, i) => i)

/** Discs further from the move turn over slightly later. */
function flipDelay(square: number, position: Position): CSSProperties | undefined {
  const { move } = position
  if (!move?.flips.includes(square)) return undefined
  const rows = Math.abs(Math.floor(square / SIZE) - Math.floor(move.square / SIZE))
  const cols = Math.abs((square % SIZE) - (move.square % SIZE))
  return { '--delay': `${90 + (Math.max(rows, cols) - 1) * 55}ms` } as CSSProperties
}

interface BoardProps {
  position: Position
  human: Player
  hints: boolean
  onPlay: (square: number) => void
}

export function Board({ position, human, hints, onPlay }: BoardProps) {
  const { board, turn, move } = position
  const legal = new Set(turn === human ? legalMoves(board, human) : [])
  const [focused, setFocused] = useState(19)
  const squares = useRef<(HTMLButtonElement | null)[]>([])

  function onKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const row = Math.floor(focused / SIZE)
    const col = focused % SIZE
    const target: Record<string, number> = {
      ArrowUp: Math.max(row - 1, 0) * SIZE + col,
      ArrowDown: Math.min(row + 1, SIZE - 1) * SIZE + col,
      ArrowLeft: row * SIZE + Math.max(col - 1, 0),
      ArrowRight: row * SIZE + Math.min(col + 1, SIZE - 1),
      Home: row * SIZE,
      End: row * SIZE + SIZE - 1,
    }
    const next = target[event.key]
    if (next === undefined) return
    event.preventDefault()
    squares.current[next]?.focus()
  }

  function label(square: number): string {
    const cell = board[square]!
    if (cell === EMPTY) return `${squareName(square)}, empty${legal.has(square) ? ', valid move' : ''}`
    return `${squareName(square)}, ${colorName(cell)}${move?.square === square ? ', last move' : ''}`
  }

  return (
    <div className="tray @container">
      <div className="coords coords-cols" aria-hidden>
        {LINES.map((i) => <span key={i}>{'abcdefgh'[i]}</span>)}
      </div>
      <div className="coords coords-rows" aria-hidden>
        {LINES.map((i) => <span key={i}>{i + 1}</span>)}
      </div>
      <div role="grid" aria-label="Reversi board" className="grid-squares" onKeyDown={onKeyDown}>
        {LINES.map((row) => (
          <div role="row" className="grid-row" key={row}>
            {LINES.map((col) => {
              const square = row * SIZE + col
              const cell = board[square]!
              const isLegal = legal.has(square)
              return (
                <div role="gridcell" className="grid-cell" key={col}>
                  <button
                    type="button"
                    ref={(node) => { squares.current[square] = node }}
                    className="pocket"
                    aria-label={label(square)}
                    aria-disabled={!isLegal}
                    data-legal={isLegal ? colorName(human) : undefined}
                    tabIndex={square === focused ? 0 : -1}
                    onFocus={() => setFocused(square)}
                    onClick={() => { if (isLegal) onPlay(square) }}
                  >
                    {cell !== EMPTY && (
                      <span
                        className="disc"
                        data-color={colorName(cell)}
                        data-placed={move?.square === square || undefined}
                        style={{ ...flipDelay(square, position), '--turn': cell === WHITE ? '180deg' : '0deg' } as CSSProperties}
                      >
                        <span className="face face-black" />
                        <span className="face face-white" />
                      </span>
                    )}
                    {move?.square === square && <span className="last-mark" />}
                    {isLegal && hints && <span className="hint" />}
                  </button>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

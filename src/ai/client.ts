import type { Board, Player } from '@/game/rules'
import type { Level } from '@/game/storage'
import { chooseMove } from './engine'
import type { MoveReply, MoveRequest } from './worker'

let worker: Worker | null = null
let lastId = 0

function stop() {
  worker?.terminate()
  worker = null
}

/**
 * Asks the worker for the computer's move. Aborting stops the search at once.
 * If the worker cannot run, a quick Medium move keeps the game going.
 */
export function requestMove(board: Board, player: Player, level: Level, signal: AbortSignal): Promise<number> {
  return new Promise((resolve) => {
    const id = ++lastId
    const fallBack = () => {
      stop()
      resolve(chooseMove(board, player, level === 'hard' ? 'medium' : level))
    }
    try {
      worker ??= new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
      const active = worker
      active.onmessage = ({ data }: MessageEvent<MoveReply>) => {
        if (data.id !== id) return
        signal.removeEventListener('abort', stop)
        resolve(data.square)
      }
      active.onerror = fallBack
      signal.addEventListener('abort', stop, { once: true })
      active.postMessage({ id, board, player, level } satisfies MoveRequest)
    } catch {
      fallBack()
    }
  })
}

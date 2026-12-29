import type { Board, Player } from '@/game/rules'
import type { Level } from '@/game/storage'
import { chooseMove } from './engine'

export interface MoveRequest {
  id: number
  board: Board
  player: Player
  level: Level
}

export interface MoveReply {
  id: number
  square: number
}

addEventListener('message', ({ data }: MessageEvent<MoveRequest>) => {
  const reply: MoveReply = { id: data.id, square: chooseMove(data.board, data.player, data.level) }
  postMessage(reply)
})

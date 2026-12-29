import { DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { BLACK, EMPTY, WHITE, type Cell } from '@/game/rules'
import { DiscIcon } from './disc'

function Strip({ cells, label }: { cells: readonly (Cell | 'play')[]; label: string }) {
  return (
    <figure className="grid gap-1.5">
      <div role="img" aria-label={label} className="flex justify-between gap-1 rounded-xl p-2" style={{ background: 'var(--tray)' }}>
        {cells.map((cell, i) => (
          <span key={i} className="grid aspect-square w-full max-w-12 place-items-center rounded-full" style={{ background: 'var(--pocket)' }}>
            {cell === 'play' ? <span className="hint" /> : cell !== EMPTY && <DiscIcon player={cell} className="size-[84%]" />}
          </span>
        ))}
      </div>
      <figcaption className="text-sm text-muted-foreground">{label}</figcaption>
    </figure>
  )
}

const heading = 'text-lg font-bold'
const list = 'mt-1 grid list-disc gap-1.5 pl-5'

export function HowToPlay() {
  return (
    <>
      <DialogHeader>
        <DialogTitle>How to play</DialogTitle>
        <DialogDescription>Finish with more discs of your colour than the computer.</DialogDescription>
      </DialogHeader>
      <section>
        <h3 className={heading}>Making a move</h3>
        <p className="mt-1 mb-3">
          Place a disc so that one or more of the computer’s discs are trapped in a straight line between your new disc
          and another of yours. Lines can run across, up and down, or diagonally.
        </p>
        <div className="grid gap-3">
          <Strip cells={[BLACK, WHITE, WHITE, WHITE, 'play', EMPTY]} label="Black can play on the dot" />
          <Strip cells={[BLACK, BLACK, BLACK, BLACK, BLACK, EMPTY]} label="Every trapped white disc turns black" />
        </div>
      </section>
      <section>
        <h3 className={heading}>Rules</h3>
        <ul className={list}>
          <li>Black moves first.</li>
          <li>Every move must turn over at least one disc. Dots mark the squares you can play.</li>
          <li>One move can turn over discs in several directions at once.</li>
          <li>If you have no valid move, your turn is skipped automatically.</li>
          <li>The game ends when neither side can move. The side with more discs wins.</li>
        </ul>
      </section>
      <section>
        <h3 className={heading}>Tips</h3>
        <ul className={list}>
          <li>Take corners when you can. A corner disc can never be turned over.</li>
          <li>Avoid the squares next to an empty corner, as they can hand it to the computer.</li>
          <li>Having many discs early on is not always good. Leaving the computer few moves matters more.</li>
        </ul>
      </section>
      <section>
        <h3 className={heading}>Keyboard</h3>
        <ul className={list}>
          <li>Press Tab to reach the board, then use the arrow keys to move between squares.</li>
          <li>Home and End jump to the ends of a row.</li>
          <li>Enter or Space places a disc.</li>
        </ul>
      </section>
    </>
  )
}

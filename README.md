<div align="center">
  <img alt="" height="88" width="88" src="./public/favicon.svg" />
  <h1>Reversi</h1>
  <p>Play Reversi against the computer in your browser.</p>
  <p><a href="https://shahnawaz-pabon.github.io/reversi/"><strong>Play now</strong></a></p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshot-dark.png" />
    <img alt="The game: score cards, a difficulty switch and buttons beside a blue board" width="800" src="./docs/screenshot.png" />
  </picture>
</div>

## Features

- Easy, Medium and Hard levels, which you can switch at any time, even mid-game
- Play as Black or White
- Undo (even a restart), move hints, live score and the last move marked
- Light and dark themes, following your device unless you choose one
- Your game and settings are saved in the browser
- Works from 320px phones to desktop, with a keyboard, a screen reader or reduced motion

## How to play

Finish with more discs of your colour than the computer. The same instructions are in the game, behind the **?** button.

1. Black moves first.
2. Place a disc so that one or more of the computer's discs are trapped in a straight line between your new disc and
   another of yours. Lines can run across, up and down, or diagonally.
3. Every trapped disc turns over to your colour. One move can turn over discs in several directions.
4. Every move must turn over at least one disc. Dots mark the squares you can play.
5. If you have no valid move, your turn is skipped automatically.
6. The game ends when neither side can move. The side with more discs wins.

**Tips:** take corners when you can, because a corner disc can never be turned over. Avoid the squares next to an empty
corner. Early on, leaving the computer few moves matters more than having many discs.

| Key | Action |
| --- | --- |
| Tab | Reach the board and the buttons |
| Arrow keys | Move between squares |
| Home, End | Jump to the ends of a row |
| Enter, Space | Place a disc |

## Difficulty levels

Pick a level with the switch under the scores. You can change it mid-game, and it applies from the computer's next move.
The code is in [`src/ai/engine.ts`](src/ai/engine.ts).

| Level | How it chooses a move | Looks ahead |
| --- | --- | --- |
| Easy | Any valid move, at random | No |
| Medium | The move that turns over the most discs | No |
| Hard | The move with the best outcome after searching possible replies | As far as it can in 0.8 s |

### Easy

Lists every valid move and picks one, each with the same chance.

### Medium

Counts how many discs each valid move would turn over and takes the highest. If several moves tie, it picks one of them
at random. This is a greedy strategy: it gains discs now, but it can give away a corner on the next turn.

### Hard

Hard uses **minimax**: it assumes that both sides always play their best move, and picks the move that leaves it best off.

1. **Search deeper step by step.** It searches one move ahead, then two, then three, and so on. When 0.8 s is up, it
   plays the best move from the last depth it finished. If it has only one valid move, it plays it without searching.
2. **Skip hopeless lines.** Alpha-beta pruning stops exploring a move once it is certain to be worse than one already
   found. This never changes the answer, only the time it takes. Corners are tried first, and so is the best move from the
   previous depth, because finding good moves early lets it skip more.
3. **Score the position.** Where the search stops before the end of the game, it adds up these points. The same things
   count against it when they favour you.

   | What it looks at | Points |
   | --- | --- |
   | Holding a corner, which can never be turned over | +80 |
   | Holding the square diagonally next to an empty corner | -25 |
   | Holding a square beside an empty corner, along the edge | -12 |
   | Mobility: each valid move it has | +6 |

4. **Play the ending exactly.** Where a line reaches the end of the game, it uses the real result instead of points: any
   win beats any unfinished position, and a bigger win beats a smaller one. Once few enough squares are left, it can
   search every line to the end, so its play is perfect from there.

The disc count is left out of the points on purpose. Having many discs early on often means having fewer good moves later.

### Timing

All levels run in a [Web Worker](https://developer.mozilla.org/docs/Web/API/Web_Workers_API), so the page stays
responsive while the computer thinks. Every reply takes at least 0.5 s, so that you can follow the game. Undo, Restart
or a change of level cancels a move that is still being worked out. If the browser cannot start the worker, Hard falls
back to Medium so that the game can go on.

## Development

You need [Node.js](https://nodejs.org/) 22.12 or later.

```bash
git clone https://github.com/shahnawaz-pabon/reversi.git
cd reversi
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts a development server at <http://localhost:5173/reversi/> |
| `npm test` | Runs the tests |
| `npm run build` | Checks types and builds into `dist/` |
| `npm run preview` | Serves the build at <http://localhost:4173/reversi/> |

Built with React, TypeScript, Vite, Tailwind CSS, shadcn/ui (Base UI), Lucide icons and Vitest.

```text
src/
  game/         Rules, turns, undo and saved games, as pure functions
  ai/           The three levels, and the Web Worker that runs them
  components/   Board, score panel and dialogs (ui/ holds the shadcn/ui parts)
  app.tsx       The game screen
  use-match.ts  Game state, computer turns and saving
```

## Deployment

Each push to `master` runs the tests, builds the game and deploys it to GitHub Pages, using
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The repository's **Settings → Pages → Source** must be
set to **GitHub Actions**.

## License

[MIT](LICENSE)

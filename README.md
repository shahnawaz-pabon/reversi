<div align="center">
  <img alt="" height="88" width="88" src="./public/favicon.svg" />
  <h1>Reversi</h1>
  <p>Play Reversi against the computer in your browser.</p>
  <p><a href="https://shahnawaz-pabon.github.io/reversi/"><strong>Play now</strong></a></p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshot-dark.png" />
    <img alt="The game: score cards, a difficulty switch and buttons beside a jade board" width="800" src="./docs/screenshot.png" />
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

### Levels

| Level | How it plays |
| --- | --- |
| Easy | Any valid move, at random |
| Medium | The move that turns over the most discs |
| Hard | Minimax with alpha-beta pruning, scoring corners and mobility, for up to 0.8 s a move |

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

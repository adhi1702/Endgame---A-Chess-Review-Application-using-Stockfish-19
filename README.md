# Endgame — Chess Review

Endgame is a browser-based chess game review application. Import a PGN to replay the game, explore alternate moves, and review each player's decisions with local Stockfish analysis.

## Live application

**Deployment URL:** https://chess-review-endgame.vercel.app/

## Features

- Import games by pasting PGN or selecting a PGN file.
- Identify openings and variations from the [Lichess chess-openings dataset](https://github.com/lichess-org/chess-openings).
- Replay games on an interactive board, flip its orientation, and navigate moves with the controls or arrow keys.
- Analyze games locally with Stockfish 19, with move classifications, player accuracy, and an evaluation chart.
- Explore candidate moves by dragging pieces on the board.
- Browse imported games and review summaries for the current browser tab.

Move classifications, accuracy scores, and the “Brilliant” label are heuristics, not official ratings. Analysis depth is fixed in the client, so analysis speed depends on the device.

## Run locally

### Requirements

- Node.js 20.9 or newer
- npm

### Start the app

```sh
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The development and production build scripts copy the Stockfish WASM assets into `frontend/public/engine` automatically.

## Privacy and storage

Games and analysis are stored in the browser's `sessionStorage` for the current tab. Closing the tab ends that session. Stockfish analysis runs locally in the browser; the app does not require an account, database, or external analysis service.

## Development commands

Run these from the repository root:

```sh
npm --prefix frontend run typecheck
npm --prefix frontend test
npm --prefix frontend run build
```

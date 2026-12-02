# Endgame — Chess Review

A browser-based chess review application built with Next.js, TypeScript, chess.js, and Stockfish WASM. Import a PGN to identify common openings, step through the game, explore candidate moves, and review heuristic move labels.

## Requirements

- Node.js 20.9 or newer
- npm

## Run locally

```sh
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. The dev and production build scripts copy the single-threaded Stockfish WASM assets into `frontend/public/engine` automatically.

## Game data and analysis

- PGNs and analysis are stored in the browser's `sessionStorage` for the current tab. Closing the tab ends that session.
- Stockfish runs locally in the browser; no Python backend, database, account, or external analysis service is used.
- Opening recognition uses the [Lichess chess-openings TSV dataset](https://github.com/lichess-org/chess-openings), converted to a compact local UCI index. The dataset is released under CC0 and identifies the most specific opening line shared by both players' moves.
- Move classifications, accuracy, and the “Brilliant” label are heuristics based on engine evaluations, not official ratings.
- Engine depth is currently fixed in the client. Analysis speed depends on the device running the browser.

## Useful commands

```sh
npm --prefix frontend run typecheck
npm --prefix frontend test
npm --prefix frontend run build
```

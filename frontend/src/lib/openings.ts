import { Chess, type Move } from "chess.js";
import type { Opening, ReviewMove } from "./types";
import openingData from "./chess-openings.json";

type OpeningLine = Opening & { uciLine: string[] };

const indexedOpenings: OpeningLine[] = openingData.map(([ecoCode, name, uciLine]) => ({
  ecoCode,
  name,
  uciLine: uciLine.split(" "),
}));

export function identifyOpening(moves: ReviewMove[]): Opening | null {
  const playedLine = moves.map((move) => move.uci);
  const match = indexedOpenings
    .filter(({ uciLine }) => uciLine.length <= playedLine.length)
    .filter(({ uciLine }) => uciLine.every((uci, index) => playedLine[index] === uci))
    .sort((left, right) => right.uciLine.length - left.uciLine.length)[0];

  if (!match) return null;
  return { ecoCode: match.ecoCode, name: match.name };
}

export function isBookPosition(moves: ReviewMove[]): boolean {
  const playedLine = moves.map((move) => move.uci);
  return indexedOpenings.some(
    ({ uciLine }) =>
      playedLine.length <= uciLine.length &&
      playedLine.every((uci, index) => uciLine[index] === uci),
  );
}

export function uciLineToSan(fen: string, line: string[]): string[] {
  const chess = new Chess(fen);
  const sanMoves: string[] = [];

  for (const uci of line) {
    const move = chess.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci[4],
    });
    sanMoves.push(move.san);
  }

  return sanMoves;
}

export function moveToUci(move: Move): string {
  return `${move.from}${move.to}${move.promotion ?? ""}`;
}

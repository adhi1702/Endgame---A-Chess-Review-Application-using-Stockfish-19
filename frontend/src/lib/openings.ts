import { Chess, type Move } from "chess.js";
import type { Opening, ReviewMove } from "./types";

type OpeningLine = Opening & { sanLine: string };

const openingLines: OpeningLine[] = [
  { ecoCode: "C20", name: "Open Game", side: "Both", sanLine: "e4 e5" },
  { ecoCode: "C50", name: "Italian Game", side: "White", sanLine: "e4 e5 Nf3 Nc6 Bc4 Bc5" },
  { ecoCode: "C60", name: "Ruy Lopez", side: "White", sanLine: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7" },
  { ecoCode: "C45", name: "Scotch Game", side: "White", sanLine: "e4 e5 Nf3 Nc6 d4 exd4 Nxd4" },
  { ecoCode: "C46", name: "Four Knights Game", side: "Both", sanLine: "e4 e5 Nf3 Nc6 Nc3 Nf6" },
  { ecoCode: "C30", name: "King's Gambit", side: "White", sanLine: "e4 e5 f4" },
  { ecoCode: "C25", name: "Vienna Game", side: "White", sanLine: "e4 e5 Nc3" },
  { ecoCode: "C42", name: "Petrov Defense", side: "Black", sanLine: "e4 e5 Nf3 Nf6" },
  { ecoCode: "C41", name: "Philidor Defense", side: "Black", sanLine: "e4 e5 Nf3 d6" },
  { ecoCode: "B01", name: "Scandinavian Defense", side: "Black", sanLine: "e4 d5" },
  { ecoCode: "B02", name: "Alekhine Defense", side: "Black", sanLine: "e4 Nf6" },
  { ecoCode: "B06", name: "Modern Defense", side: "Black", sanLine: "e4 g6" },
  { ecoCode: "B20", name: "Sicilian Defense", side: "Black", sanLine: "e4 c5" },
  { ecoCode: "B32", name: "Open Sicilian", side: "Black", sanLine: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4" },
  { ecoCode: "B90", name: "Sicilian Najdorf", side: "Black", sanLine: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6" },
  { ecoCode: "C00", name: "French Defense", side: "Black", sanLine: "e4 e6 d4 d5" },
  { ecoCode: "B10", name: "Caro-Kann Defense", side: "Black", sanLine: "e4 c6 d4 d5" },
  { ecoCode: "D00", name: "Queen's Pawn Game", side: "Both", sanLine: "d4 d5" },
  { ecoCode: "D06", name: "Queen's Gambit", side: "White", sanLine: "d4 d5 c4 e6 Nc3 Nf6" },
  { ecoCode: "D10", name: "Slav Defense", side: "Black", sanLine: "d4 d5 c4 c6 Nc3 Nf6" },
  { ecoCode: "E00", name: "Indian Defense", side: "Black", sanLine: "d4 Nf6" },
  { ecoCode: "E70", name: "King's Indian Defense", side: "Black", sanLine: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6" },
  { ecoCode: "E20", name: "Nimzo-Indian Defense", side: "Black", sanLine: "d4 Nf6 c4 e6 Nc3 Bb4" },
  { ecoCode: "E12", name: "Queen's Indian Defense", side: "Black", sanLine: "d4 Nf6 c4 e6 Nf3 b6 g3 Bb7" },
  { ecoCode: "D70", name: "Grunfeld Defense", side: "Black", sanLine: "d4 Nf6 c4 g6 Nc3 d5" },
  { ecoCode: "A60", name: "Benoni Defense", side: "Black", sanLine: "d4 Nf6 c4 c5" },
  { ecoCode: "A10", name: "English Opening", side: "White", sanLine: "c4 e5" },
  { ecoCode: "A30", name: "English Symmetrical", side: "Both", sanLine: "c4 c5" },
  { ecoCode: "A04", name: "Reti Opening", side: "White", sanLine: "Nf3 d5 c4" },
  { ecoCode: "A07", name: "King's Indian Attack", side: "White", sanLine: "Nf3 d5 g3" },
  { ecoCode: "A02", name: "Bird Opening", side: "White", sanLine: "f4" },
  { ecoCode: "B07", name: "Pirc Defense", side: "Black", sanLine: "e4 d6 d4 Nf6 Nc3 g6" },
  { ecoCode: "A80", name: "Dutch Defense", side: "Black", sanLine: "d4 f5 c4 Nf6 g3 e6 Bg2" },
  { ecoCode: "D02", name: "London System", side: "White", sanLine: "d4 d5 Bf4 Nf6 e3 e6 Nf3" },
  { ecoCode: "E00", name: "Catalan Opening", side: "White", sanLine: "d4 Nf6 c4 e6 g3 d5 Bg2" },
];

function toUciLine(sanLine: string): string[] {
  const chess = new Chess();
  return sanLine.split(" ").map((san) => {
    const move = chess.move(san);
    return `${move.from}${move.to}${move.promotion ?? ""}`;
  });
}

const indexedOpenings = openingLines.map((opening) => ({
  ...opening,
  uciLine: toUciLine(opening.sanLine),
}));

export function identifyOpening(moves: ReviewMove[]): Opening | null {
  const playedLine = moves.map((move) => move.uci);
  const match = indexedOpenings
    .filter(({ uciLine }) => uciLine.length <= playedLine.length)
    .filter(({ uciLine }) => uciLine.every((uci, index) => playedLine[index] === uci))
    .sort((left, right) => right.uciLine.length - left.uciLine.length)[0];

  if (!match) return null;
  return { ecoCode: match.ecoCode, name: match.name, side: match.side };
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

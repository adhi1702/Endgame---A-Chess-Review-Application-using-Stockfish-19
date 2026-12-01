import { Chess } from "chess.js";
import { identifyOpening } from "./openings";
import type { Opening, ReviewGame, ReviewMove } from "./types";

const defaultFen = new Chess().fen();
const maxPgnLength = 1_000_000;

function rating(headerValue: string | undefined): number | null {
  if (!headerValue) return null;
  const parsed = Number.parseInt(headerValue, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parsePgn(pgn: string): ReviewGame {
  const normalizedPgn = pgn.trim();
  if (!normalizedPgn) throw new Error("Paste a PGN to import a game.");
  if (normalizedPgn.length > maxPgnLength) {
    throw new Error("PGN is too large to import (limit: 1 MB).");
  }

  const chess = new Chess();
  try {
    chess.loadPgn(normalizedPgn);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "The PGN could not be parsed.";
    throw new Error(`Invalid PGN: ${detail}`);
  }

  const headers = chess.getHeaders();
  const history = chess.history({ verbose: true });
  if (history.length === 0) throw new Error("The PGN contains no moves.");

  const moves: ReviewMove[] = history.map((move, index) => ({
    ply: index + 1,
    moveNumber: Math.floor(index / 2) + 1,
    color: move.color,
    san: move.san,
    uci: `${move.from}${move.to}${move.promotion ?? ""}`,
    from: move.from,
    to: move.to,
    piece: move.piece,
    captured: move.captured,
    fenAfter: move.after,
  }));
  const initialFen = headers.FEN || defaultFen;
  const recognizedOpening = initialFen === defaultFen ? identifyOpening(moves) : null;
  const openingHeader = headers.Opening;
  const ecoHeader = headers.ECO;
  const opening: Opening | null = recognizedOpening ?? (
    openingHeader || ecoHeader
      ? {
          name: openingHeader || `ECO ${ecoHeader}`,
          ecoCode: ecoHeader || "—",
          side: "Both",
        }
      : null
  );
  const date = headers.Date;

  return {
    id: crypto.randomUUID(),
    pgn: normalizedPgn,
    whitePlayer: headers.White || "White",
    blackPlayer: headers.Black || "Black",
    result: headers.Result || "*",
    event: headers.Event || "Imported game",
    playedAt: date && !date.includes("?") ? date : null,
    initialFen,
    opening,
    timeControl: headers.TimeControl || null,
    whiteRating: rating(headers.WhiteElo),
    blackRating: rating(headers.BlackElo),
    moves,
    analysisSummary: null,
  };
}

export function playUci(fen: string, uci: string): { fen: string; san: string } {
  const chess = new Chess(fen);
  const move = chess.move({
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci[4],
  });
  return { fen: chess.fen(), san: move.san };
}

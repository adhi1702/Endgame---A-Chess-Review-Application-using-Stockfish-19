import type { Color, PieceSymbol, Square } from "chess.js";

export const moveClassifications = [
  "Book",
  "Brilliant",
  "Great",
  "Best",
  "Excellent",
  "Good",
  "Miss",
  "Inaccuracy",
  "Mistake",
  "Blunder",
] as const;

export type MoveClassification = (typeof moveClassifications)[number];

export type Opening = {
  ecoCode: string;
  name: string;
  side: "White" | "Black" | "Both";
};

export type MoveAnalysis = {
  evaluationBefore: number;
  evaluationAfter: number;
  centipawnLoss: number;
  classification: MoveClassification;
  bestMoveUci: string | null;
  principalVariation: string[];
  bestResponseUci: string | null;
  responseVariation: string[];
  isBestMove: boolean;
  brilliant: boolean;
};

export type ReviewMove = {
  ply: number;
  moveNumber: number;
  color: Color;
  san: string;
  uci: string;
  from: Square;
  to: Square;
  piece: PieceSymbol;
  captured?: PieceSymbol;
  fenAfter: string;
  analysis?: MoveAnalysis;
};

export type GameAnalysisSummary = {
  accuracyWhite: number;
  accuracyBlack: number;
  qualityCounts: Record<MoveClassification, number>;
};

export type ReviewGame = {
  id: string;
  pgn: string;
  whitePlayer: string;
  blackPlayer: string;
  result: string;
  event: string;
  playedAt: string | null;
  initialFen: string;
  opening: Opening | null;
  timeControl: string | null;
  whiteRating: number | null;
  blackRating: number | null;
  moves: ReviewMove[];
  analysisSummary: GameAnalysisSummary | null;
};

export type EngineResult = {
  evaluation: number;
  bestMoveUci: string | null;
  principalVariation: string[];
  depth: number;
};

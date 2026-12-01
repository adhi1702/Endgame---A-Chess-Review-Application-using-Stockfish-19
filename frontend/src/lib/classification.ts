import type { MoveClassification } from "./types";

export function classifyMove(
  centipawnLoss: number,
  options: {
    isBook?: boolean;
    beforeEvaluation?: number;
    isBestMove?: boolean;
    brilliantSacrifice?: boolean;
  } = {},
): MoveClassification {
  const {
    isBook = false,
    beforeEvaluation = 0,
    isBestMove = false,
    brilliantSacrifice = false,
  } = options;

  if (isBook) return "Book";
  if (brilliantSacrifice && isBestMove && centipawnLoss <= 10) return "Brilliant";
  if (beforeEvaluation >= 3 && centipawnLoss >= 100 && centipawnLoss < 300) return "Miss";
  if (centipawnLoss <= 10) return "Best";
  if (centipawnLoss <= 30) return "Excellent";
  if (centipawnLoss <= 80) return "Good";
  if (centipawnLoss <= 150) return "Inaccuracy";
  if (centipawnLoss <= 300) return "Mistake";
  return "Blunder";
}

import { Chess, type Square } from "chess.js";
import { classifyMove } from "./classification";
import { isBookPosition, moveToUci, uciLineToSan } from "./openings";
import { getStockfishEngine } from "./stockfish";
import {
  moveClassifications,
  type GameAnalysisSummary,
  type MoveAnalysis,
  type ReviewGame,
  type ReviewMove,
} from "./types";

const pieceValues = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 } as const;
const engineDepth = 11;

function isBrilliantSacrifice(
  boardAfterMove: Chess,
  destination: string,
  movedPieceValue: number,
  isBestMove: boolean,
  centipawnLoss: number,
): boolean {
  if (!isBestMove || centipawnLoss > 10 || movedPieceValue < 3) return false;
  return boardAfterMove
    .moves({ verbose: true })
    .some((response) => response.to === destination && response.isCapture());
}

function createMoveAnalysis(
  move: ReviewMove,
  evaluationBefore: number,
  evaluationAfter: number,
  bestMoveUci: string | null,
  principalVariation: string[],
  bestResponseUci: string | null,
  responseVariation: string[],
  isBook: boolean,
  brilliantSacrifice: boolean,
): MoveAnalysis {
  const moverPerspective = move.color === "w" ? 1 : -1;
  const centipawnLoss = Math.max(
    0,
    Math.round((evaluationBefore - evaluationAfter) * moverPerspective * 100),
  );
  const isBestMove = bestMoveUci === move.uci;
  const classification = classifyMove(centipawnLoss, {
    isBook,
    beforeEvaluation: evaluationBefore * moverPerspective,
    isBestMove,
    brilliantSacrifice,
  });

  return {
    evaluationBefore,
    evaluationAfter,
    centipawnLoss,
    classification,
    bestMoveUci,
    principalVariation,
    bestResponseUci,
    responseVariation,
    isBestMove,
    brilliant: classification === "Brilliant",
  };
}

export async function analyzeCandidateMove(
  beforeFen: string,
  moveUci: string,
): Promise<{ move: string; fen: string; analysis: MoveAnalysis }> {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(moveUci)) {
    throw new Error("The selected move is not a valid UCI move.");
  }
  const from = moveUci.slice(0, 2) as Square;
  const to = moveUci.slice(2, 4) as Square;
  const before = new Chess(beforeFen);
  const movingPiece = before.get(from);
  if (!movingPiece) throw new Error("The selected square has no piece to move.");

  const move = before.move({
    from,
    to,
    promotion: moveUci[4] ?? "q",
  });
  const afterFen = before.fen();
  const engine = getStockfishEngine();
  const [beforeEvaluation, afterEvaluation] = await Promise.all([
    engine.analyze(beforeFen, engineDepth),
    engine.analyze(afterFen, engineDepth),
  ]);
  const candidate: ReviewMove = {
    ply: 1,
    moveNumber: 1,
    color: move.color,
    san: move.san,
    uci: moveToUci(move),
    from: move.from,
    to: move.to,
    piece: move.piece,
    captured: move.captured,
    fenAfter: afterFen,
  };
  const brilliantSacrifice = isBrilliantSacrifice(
    before,
    move.to,
    pieceValues[movingPiece.type],
    beforeEvaluation.bestMoveUci === candidate.uci,
    0,
  );
  const analysis = createMoveAnalysis(
    candidate,
    beforeEvaluation.evaluation,
    afterEvaluation.evaluation,
    beforeEvaluation.bestMoveUci,
    uciLineToSan(beforeFen, beforeEvaluation.principalVariation),
    afterEvaluation.bestMoveUci,
    uciLineToSan(afterFen, afterEvaluation.principalVariation),
    false,
    brilliantSacrifice,
  );

  return { move: move.san, fen: afterFen, analysis };
}

export async function analyzeGame(
  game: ReviewGame,
  onProgress?: (completed: number, total: number) => void,
): Promise<ReviewGame> {
  const board = new Chess(game.initialFen);
  const engine = getStockfishEngine();
  const analyzedMoves: ReviewMove[] = [];
  const qualityCounts = Object.fromEntries(
    moveClassifications.map((classification) => [classification, 0]),
  ) as Record<(typeof moveClassifications)[number], number>;
  const accuracyLoss: Record<"w" | "b", number[]> = { w: [], b: [] };
  let beforeEvaluation = await engine.analyze(board.fen(), engineDepth);
  const totalPositions = game.moves.length;

  for (const [index, move] of game.moves.entries()) {
    const piece = board.get(move.from);
    if (!piece) throw new Error(`Could not replay move ${move.san} at ply ${move.ply}.`);

    const playedMove = board.move({
      from: move.from,
      to: move.to,
      promotion: move.uci[4] ?? "q",
    });
    const afterEvaluation = await engine.analyze(board.fen(), engineDepth);
    const isBook = game.initialFen === new Chess().fen() &&
      isBookPosition(game.moves.slice(0, index + 1));
    const brilliantSacrifice = isBrilliantSacrifice(
      board,
      move.to,
      pieceValues[piece.type],
      beforeEvaluation.bestMoveUci === move.uci,
      0,
    );
    const analysis = createMoveAnalysis(
      move,
      beforeEvaluation.evaluation,
      afterEvaluation.evaluation,
      beforeEvaluation.bestMoveUci,
      uciLineToSan(move.ply === 1 ? game.initialFen : game.moves[index - 1].fenAfter, beforeEvaluation.principalVariation),
      afterEvaluation.bestMoveUci,
      uciLineToSan(board.fen(), afterEvaluation.principalVariation),
      isBook,
      brilliantSacrifice,
    );

    analyzedMoves.push({ ...move, san: playedMove.san, analysis });
    qualityCounts[analysis.classification] += 1;
    accuracyLoss[move.color].push(analysis.centipawnLoss);
    beforeEvaluation = afterEvaluation;
    onProgress?.(index + 1, totalPositions);
  }

  const averageAccuracy = (losses: number[]) =>
    losses.length
      ? Math.round(
          losses.reduce((sum, loss) => sum + 100 * Math.exp(-loss / 350), 0) /
            losses.length,
        )
      : 0;
  const summary: GameAnalysisSummary = {
    accuracyWhite: averageAccuracy(accuracyLoss.w),
    accuracyBlack: averageAccuracy(accuracyLoss.b),
    qualityCounts,
  };

  return { ...game, moves: analyzedMoves, analysisSummary: summary };
}

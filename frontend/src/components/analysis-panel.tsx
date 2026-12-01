import { Activity, ArrowRight, Sparkles } from "lucide-react";
import { uciLineToSan } from "@/lib/openings";
import type { MoveAnalysis, ReviewGame, ReviewMove } from "@/lib/types";
import { QualityBadge } from "./quality-badge";

export type Exploration = {
  fen: string;
  move: string;
  pending: boolean;
  analysis: MoveAnalysis | null;
  error: string | null;
};

export function AnalysisPanel({
  game,
  selectedMove,
  selectedPly,
  exploration,
  progress,
  onAnalyze,
  analysisError,
  analysisPending,
}: {
  game: ReviewGame;
  selectedMove: ReviewMove | null;
  selectedPly: number;
  exploration: Exploration | null;
  progress: { completed: number; total: number } | null;
  onAnalyze: () => void;
  analysisError: string;
  analysisPending: boolean;
}) {
  const analysis = exploration?.analysis ?? selectedMove?.analysis ?? null;
  const analysisMove = exploration ? null : selectedMove;
  const beforeFen = selectedMove
    ? selectedPly > 1 ? game.moves[selectedPly - 2].fenAfter : game.initialFen
    : null;
  const bestMoveSan =
    analysisMove?.analysis?.bestMoveUci && beforeFen
      ? uciLineToSan(beforeFen, [analysisMove.analysis.bestMoveUci])[0]
      : null;

  return (
    <section className="panel analysis-panel" aria-live="polite">
      <div className="panel-heading">
        <div className="analysis-panel-title">
          <span className="engine-mark"><Activity size={17} /></span>
          <div>
            <span className="eyebrow">STOCKFISH 19 · LOCAL</span>
            <h2>{exploration ? "Move exploration" : "Game review"}</h2>
          </div>
        </div>
        <span className={`engine-indicator${analysisPending || exploration?.pending ? " thinking" : ""}`} />
      </div>

      {exploration?.pending ? (
        <div className="analysis-placeholder">
          <span className="thinking-indicator"><Activity size={18} /></span>
          <p>Evaluating {exploration.move} with Stockfish…</p>
        </div>
      ) : exploration?.error ? (
        <div className="analysis-error" role="alert">{exploration.error}</div>
      ) : analysis ? (
        <div className="analysis-result">
          <div className="verdict-row">
            <div>
              <span className="eyebrow">{exploration ? "EXPLORED MOVE" : "SELECTED MOVE"}</span>
              <h3>{exploration?.move ?? selectedMove?.san}</h3>
            </div>
            <QualityBadge classification={analysis.classification} />
          </div>
          {analysis.brilliant && (
            <div className="brilliant-callout">
              <Sparkles size={16} />
              <span>Brilliant move — a precise tactical choice.</span>
            </div>
          )}
          <div className="analysis-metrics">
            <div>
              <span>Evaluation</span>
              <b>{formatEvaluation(analysis.evaluationAfter)}</b>
            </div>
            <div>
              <span>Centipawn loss</span>
              <b>{analysis.centipawnLoss} cp</b>
            </div>
            {!exploration && (
              <div>
                <span>Best move</span>
                <b>{bestMoveSan || "—"}</b>
              </div>
            )}
          </div>
          {analysis.responseVariation.length > 0 && (
            <div className="continuation-block">
              <span className="eyebrow">BEST CONTINUATION</span>
              <p>{analysis.responseVariation.slice(0, 8).join(" ")}</p>
            </div>
          )}
          {!exploration && selectedMove && (
            <div className="played-move-line">
              <span>Played by {selectedMove.color === "w" ? game.whitePlayer : game.blackPlayer}</span>
              <ArrowRight size={14} />
              <QualityBadge classification={analysis.classification} compact />
            </div>
          )}
        </div>
      ) : (
        <div className="analysis-placeholder">
          <span className="thinking-indicator"><Sparkles size={18} /></span>
          {analysisPending ? (
            <>
              <p>Reviewing the game with Stockfish…</p>
              {progress && (
                <div className="analysis-progress" aria-label="Analysis progress">
                  <span style={{ width: `${(progress.completed / progress.total) * 100}%` }} />
                </div>
              )}
              {progress && <small>{progress.completed} / {progress.total} moves reviewed</small>}
            </>
          ) : (
            <>
              <p>{analysisError || "Run a local review to see move quality and the strongest continuation."}</p>
              <button className="button button-muted full-width" type="button" onClick={onAnalyze}>
                <Activity size={16} /> Analyze game
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}

function formatEvaluation(value: number): string {
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}`;
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Chess, type Move, type Square } from "chess.js";
import {
  ArrowLeft,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { AnalysisPanel, type Exploration } from "@/components/analysis-panel";
import { ChessboardView } from "@/components/chessboard-view";
import { EvaluationChart } from "@/components/evaluation-chart";
import { MoveList } from "@/components/move-list";
import { analyzeCandidateMove, analyzeGame } from "@/lib/analysis";
import { useGames } from "@/providers/game-provider";
import type { ReviewGame } from "@/lib/types";

function asSquare(value: string): Square | null {
  return /^[a-h][1-8]$/.test(value) ? value as Square : null;
}

export function ReviewWorkspace() {
  const id = useParams<{ id: string }>()?.id;
  const { games, hydrated, updateGame } = useGames();
  const storedGame = games.find((item) => item.id === id);
  const [selectedPly, setSelectedPly] = useState(0);
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [exploration, setExploration] = useState<Exploration | null>(null);
  const [analysisPending, setAnalysisPending] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState<{ completed: number; total: number } | null>(null);
  const [analysisError, setAnalysisError] = useState("");
  const explorationRequest = useRef(0);
  const initializedGame = useRef<string | null>(null);

  useEffect(() => {
    if (!hydrated || !storedGame || initializedGame.current === storedGame.id) return;
    initializedGame.current = storedGame.id;
    setSelectedPly(storedGame.analysisSummary ? 1 : 0);
    setExploration(null);
  }, [hydrated, storedGame]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.key === "ArrowLeft") setSelectedPly((ply) => Math.max(0, ply - 1));
      if (event.key === "ArrowRight") setSelectedPly((ply) => Math.min(game?.moves.length ?? 0, ply + 1));
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [storedGame?.moves.length]);

  if (!hydrated) return <div className="page-loading" aria-label="Loading review" />;
  if (!storedGame) {
    return (
      <section className="page empty-workspace">
        <span className="empty-icon"><Sparkles size={22} /></span>
        <h2>This game isn’t in this tab</h2>
        <p>Games are stored for the current browser session. Import the PGN again to review it.</p>
        <Link className="button button-muted" href="/games"><ArrowLeft size={15} /> Back to games</Link>
      </section>
    );
  }

  const game = storedGame;
  const selectedMove = game.moves[selectedPly - 1] ?? null;
  const currentFen = selectedPly === 0
    ? game.initialFen
    : game.moves[selectedPly - 1].fenAfter;
  const boardFen = exploration?.fen ?? currentFen;
  const bestResponseUci = exploration
    ? exploration.analysis?.bestResponseUci ?? null
    : selectedMove?.analysis?.bestResponseUci ?? null;

  function selectPly(ply: number) {
    explorationRequest.current += 1;
    setExploration(null);
    setSelectedPly(Math.max(0, Math.min(game!.moves.length, ply)));
  }

  function exploreMove(from: string, to: string): boolean {
    const fromSquare = asSquare(from);
    const toSquare = asSquare(to);
    if (!fromSquare || !toSquare) return false;

    const beforeFen = exploration?.fen ?? currentFen;
    const board = new Chess(beforeFen);
    let move: Move;
    try {
      const piece = board.get(fromSquare);
      if (!piece) return false;
      move = board.move({
        from: fromSquare,
        to: toSquare,
        promotion: piece.type === "p" && (toSquare.endsWith("1") || toSquare.endsWith("8")) ? "q" : undefined,
      });
    } catch {
      return false;
    }

    const requestId = ++explorationRequest.current;
    const fen = board.fen();
    const uci = `${move.from}${move.to}${move.promotion ?? ""}`;
    setExploration({ fen, move: move.san, pending: true, analysis: null, error: null });
    void analyzeCandidateMove(beforeFen, uci)
      .then((result) => {
        if (requestId !== explorationRequest.current) return;
        setExploration({
          fen: result.fen,
          move: result.move,
          pending: false,
          analysis: result.analysis,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (requestId !== explorationRequest.current) return;
        const message = error instanceof Error ? error.message : "Move analysis failed.";
        setExploration({ fen, move: move.san, pending: false, analysis: null, error: message });
      });
    return true;
  }

  async function runAnalysis() {
    if (analysisPending) return;
    setAnalysisPending(true);
    setAnalysisError("");
    setAnalysisProgress({ completed: 0, total: game.moves.length });
    try {
      const analyzed = await analyzeGame(game, (completed, total) => {
        setAnalysisProgress({ completed, total });
      });
      updateGame(analyzed);
      setSelectedPly((ply) => ply || 1);
      setExploration(null);
    } catch (error) {
      setAnalysisError(error instanceof Error ? error.message : "Stockfish analysis failed.");
    } finally {
      setAnalysisPending(false);
    }
  }

  function returnToGame() {
    explorationRequest.current += 1;
    setExploration(null);
  }

  const openingLabel = game.opening
    ? `${game.opening.side === "Black" ? "Black defense" : game.opening.side === "White" ? "White opening" : "Both sides"} · ${game.opening.name}`
    : "Opening not identified";

  return (
    <section className="page review-page">
      <div className="review-heading">
        <div className="review-heading-copy">
          <div className="review-heading-top">
            <Link href="/games" className="back-link"><ArrowLeft size={15} /> All games</Link>
            <span className="eyebrow">GAME REVIEW</span>
          </div>
          <h1>{game.whitePlayer} <span>vs</span> {game.blackPlayer}</h1>
          <div className="game-meta-line">
            <span>{game.event}</span>
            <i />
            <span>{game.playedAt || "Date unknown"}</span>
            <i />
            <span>{game.result}</span>
            <span className={`opening-badge${game.opening ? "" : " muted"}`}>
              {openingLabel}{game.opening?.ecoCode ? ` · ${game.opening.ecoCode}` : ""}
            </span>
            {game.timeControl && <span className="time-control-badge">{game.timeControl}</span>}
          </div>
        </div>
        <div className="review-heading-actions">
          <button
            className="button button-primary"
            type="button"
            onClick={runAnalysis}
            disabled={analysisPending}
          >
            <Sparkles size={16} />
            {analysisPending ? "Reviewing…" : game.analysisSummary ? "Reanalyze" : "Analyze game"}
          </button>
        </div>
      </div>

      <div className="review-grid">
        <section className="board-column" aria-label="Chessboard and navigation">
          <div className="board-player-row">
            <PlayerTag name={orientation === "white" ? game.blackPlayer : game.whitePlayer} color={orientation === "white" ? "b" : "w"} />
            <button
              className="board-orientation-button"
              type="button"
              onClick={() => setOrientation((current) => current === "white" ? "black" : "white")}
              aria-label="Flip board orientation"
            >
              <ArrowLeftRight size={15} /> Flip board
            </button>
          </div>

          <div className="board-stage">
            <ChessboardView
              fen={boardFen}
              orientation={orientation}
              selectedMove={exploration ? null : selectedMove}
              bestMoveUci={bestResponseUci}
              onPieceDrop={exploreMove}
            />
            <div className="board-evaluation">
                <span>{formatEvaluation(exploration?.analysis?.evaluationAfter ?? selectedMove?.analysis?.evaluationAfter ?? null)}</span>
              <div>
                  <i style={{ height: `${evaluationFill(exploration?.analysis?.evaluationAfter ?? selectedMove?.analysis?.evaluationAfter ?? null)}%` }} />
              </div>
            </div>
          </div>

          <div className="board-player-row bottom">
            <PlayerTag name={orientation === "white" ? game.whitePlayer : game.blackPlayer} color={orientation === "white" ? "w" : "b"} />
            <span className="turn-status">
              {exploration
                ? exploration.pending ? "Analyzing variation…" : exploration.error || "Exploration line"
                : selectedPly === 0
                  ? "Starting position"
                  : `After ${selectedMove?.san} · ${selectedMove?.color === "w" ? "Black" : "White"} to move`}
            </span>
          </div>

          {exploration && (
            <div className="exploration-banner" aria-live="polite">
              <span>{exploration.pending ? "Stockfish is evaluating this move…" : "You are exploring a variation."}</span>
              <button type="button" onClick={returnToGame}>Return to game</button>
            </div>
          )}

          <div className="board-navigation" aria-label="Move navigation">
            <button type="button" onClick={() => selectPly(0)} aria-label="Go to starting position">
              <ChevronsLeft size={17} />
            </button>
            <button type="button" onClick={() => selectPly(selectedPly - 1)} disabled={selectedPly === 0} aria-label="Previous move">
              <ChevronLeft size={17} />
            </button>
            <span>{selectedPly === 0 ? "Start" : `${Math.ceil(selectedPly / 2)}.${selectedPly % 2 ? "…" : ""}`}</span>
            <button type="button" onClick={() => selectPly(selectedPly + 1)} disabled={selectedPly === game.moves.length} aria-label="Next move">
              <ChevronRight size={17} />
            </button>
            <button type="button" onClick={() => selectPly(game.moves.length)} aria-label="Go to final position">
              <ChevronsRight size={17} />
            </button>
            <button type="button" onClick={returnToGame} disabled={!exploration} aria-label="Return to game position">
              <RotateCcw size={15} />
            </button>
          </div>
          <p className="keyboard-hint">Use ← → to step through the game, or drag a piece to explore a line.</p>
        </section>

        <aside className={`review-rail${game.analysisSummary || exploration ? " has-review" : ""}`}>
          <AnalysisPanel
            game={game}
            selectedMove={selectedMove}
            selectedPly={selectedPly}
            exploration={exploration}
            progress={analysisProgress}
            onAnalyze={runAnalysis}
            analysisError={analysisError}
            analysisPending={analysisPending}
          />
          <MoveList game={game} selectedPly={selectedPly} onSelect={selectPly} />
          <EvaluationChart game={game} />
          <SessionSummary game={game} />
        </aside>
      </div>
    </section>
  );
}

function PlayerTag({ name, color }: { name: string; color: "w" | "b" }) {
  return (
    <div className="player-tag">
      <span className={`player-piece ${color}`}>{color === "w" ? "♙" : "♟"}</span>
      <b>{name}</b>
      <small>({color === "w" ? "White" : "Black"})</small>
    </div>
  );
}

function SessionSummary({ game }: { game: ReviewGame }) {
  return (
    <section className="panel session-summary">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">GAME SNAPSHOT</span>
          <h2>Player accuracy</h2>
        </div>
        {game.analysisSummary && <span className="status-pill">Reviewed</span>}
      </div>
      <div className="accuracy-grid">
        <div><span>{game.whitePlayer}</span><b>{formatPercent(game.analysisSummary?.accuracyWhite)}</b></div>
        <div><span>{game.blackPlayer}</span><b>{formatPercent(game.analysisSummary?.accuracyBlack)}</b></div>
      </div>
      {game.analysisSummary ? (
        <div className="quality-counts">
          {(["Brilliant", "Great", "Inaccuracy", "Mistake", "Blunder"] as const).map((classification) => (
            <div key={classification} className={classification.toLowerCase()}>
              <span>{classification}</span>
              <b>{game.analysisSummary?.qualityCounts[classification] ?? 0}</b>
            </div>
          ))}
        </div>
      ) : (
        <p className="summary-hint">Move counts and review scores appear after local analysis.</p>
      )}
      <p className="rating-note">Move labels are analysis heuristics, not an official rating.</p>
    </section>
  );
}

function formatPercent(value?: number | null): string {
  return value == null ? "—" : `${value}%`;
}

function formatEvaluation(value: number | null): string {
  if (value === null) return "—";
  return `${value > 0 ? "+" : ""}${value.toFixed(1)}`;
}

function evaluationFill(value: number | null): number {
  if (value === null) return 50;
  return 50 + Math.tanh(value / 4) * 50;
}

import type { ReviewGame } from "@/lib/types";

export function EvaluationChart({ game }: { game: ReviewGame }) {
  const analyzed = game.moves.filter((move) => move.analysis);
  if (!analyzed.length) {
    return (
      <section className="panel evaluation-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">POSITION SWING</span>
            <h2>Evaluation timeline</h2>
          </div>
          <span className="status-pill">After analysis</span>
        </div>
        <div className="chart-empty">Run a review to see how the position changed.</div>
      </section>
    );
  }

  const width = 640;
  const height = 132;
  const padding = 12;
  const maxScore = 5;
  const points = analyzed.map((move, index) => {
    const score = move.analysis!.evaluationAfter;
    const x = padding + (index / Math.max(1, analyzed.length - 1)) * (width - padding * 2);
    const y = padding + ((maxScore - Math.max(-maxScore, Math.min(maxScore, score))) / (maxScore * 2)) * (height - padding * 2);
    return `${x},${y}`;
  }).join(" ");
  const zeroY = height / 2;

  return (
    <section className="panel evaluation-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">POSITION SWING</span>
          <h2>Evaluation timeline</h2>
        </div>
        <span className="status-pill">White advantage</span>
      </div>
      <svg className="evaluation-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Evaluation over the course of the game">
        <line x1={padding} y1={zeroY} x2={width - padding} y2={zeroY} className="chart-zero" />
        <polyline points={points} className="chart-line" />
      </svg>
      <div className="chart-endpoints"><span>Opening</span><span>End of game</span></div>
    </section>
  );
}

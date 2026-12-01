"use client";

import { useMemo } from "react";
import type { ReviewGame, ReviewMove } from "@/lib/types";

export function MoveList({
  game,
  selectedPly,
  onSelect,
}: {
  game: ReviewGame;
  selectedPly: number;
  onSelect: (ply: number) => void;
}) {
  const rows = useMemo(() => {
    const grouped: { number: number; white: ReviewMove; black?: ReviewMove }[] = [];
    for (let index = 0; index < game.moves.length; index += 2) {
      grouped.push({
        number: Math.floor(index / 2) + 1,
        white: game.moves[index],
        black: game.moves[index + 1],
      });
    }
    return grouped;
  }, [game.moves]);

  return (
    <section className="panel move-list-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">THE GAME</span>
          <h2>Move list <small>{game.moves.length} half-moves</small></h2>
        </div>
        <span className="move-count">{game.moves.length}</span>
      </div>
      <div className="move-list-scroll" aria-label="Game moves">
        {rows.map(({ number, white, black }) => (
          <div className="move-row" key={number}>
            <span className="move-number">{number}.</span>
            <MoveButton move={white} selected={selectedPly === white.ply} onSelect={onSelect} />
            {black
              ? <MoveButton move={black} selected={selectedPly === black.ply} onSelect={onSelect} />
              : <span className="empty-move" />}
          </div>
        ))}
      </div>
      <div className="move-key">
        <span><i className="quality-dot brilliant" /> Brilliant</span>
        <span><i className="quality-dot best" /> Best / great</span>
        <span><i className="quality-dot inaccuracy" /> Error</span>
      </div>
    </section>
  );
}

function MoveButton({
  move,
  selected,
  onSelect,
}: {
  move: ReviewMove;
  selected: boolean;
  onSelect: (ply: number) => void;
}) {
  const classification = move.analysis?.classification;
  return (
    <button
      className={`move-button${selected ? " selected" : ""}`}
      type="button"
      onClick={() => onSelect(move.ply)}
      aria-current={selected ? "step" : undefined}
      title={classification ? `${move.san} — ${classification}` : move.san}
    >
      <span>{move.san}</span>
      {classification && (
        <span className={`move-class ${classification.toLowerCase()}`}>{classification}</span>
      )}
    </button>
  );
}

"use client";

import { cloneElement, useMemo } from "react";
import dynamic from "next/dynamic";
import { Chess, type Square } from "chess.js";
import { defaultPieces, type PieceRenderObject } from "react-chessboard";
import type { ReviewMove } from "@/lib/types";

const Chessboard = dynamic(
  () => import("react-chessboard").then((module) => module.Chessboard),
  { ssr: false, loading: () => <div className="board-loading">Loading board…</div> },
);

function markerFor(classification: string): string {
  switch (classification) {
    case "Brilliant": return "!!";
    case "Great": return "!";
    case "Best":
    case "Excellent": return "✓";
    case "Inaccuracy": return "?!";
    case "Mistake": return "?";
    case "Blunder": return "??";
    case "Miss": return "!";
    case "Book": return "B";
    default: return "·";
  }
}

function markedPieces(
  fen: string,
  move: ReviewMove | null,
): PieceRenderObject {
  if (!move?.analysis) return defaultPieces;
  const piece = new Chess(fen).get(move.to as Square);
  if (!piece) return defaultPieces;

  const key = `${piece.color === "w" ? "w" : "b"}${piece.type.toUpperCase()}` as keyof PieceRenderObject;
  const originalRenderer = defaultPieces[key];
  if (!originalRenderer) return defaultPieces;
  const renderers: PieceRenderObject = { ...defaultPieces };
  const marker = markerFor(move.analysis.classification);

  renderers[key] = (props) => {
    const originalPiece = originalRenderer(props);
    if (props?.square !== move.to) return originalPiece;
    return cloneElement(originalPiece, {}, (
      <>
        {originalPiece.props.children}
        <g className={`piece-quality-mark ${move.analysis?.classification.toLowerCase()}`}>
          <circle cx="35" cy="10" r="7" />
          <text x="35" y="12" textAnchor="middle">{marker}</text>
        </g>
      </>
    ));
  };
  return renderers;
}

export function ChessboardView({
  fen,
  orientation,
  selectedMove,
  bestMoveUci,
  onPieceDrop,
}: {
  fen: string;
  orientation: "white" | "black";
  selectedMove: ReviewMove | null;
  bestMoveUci: string | null;
  onPieceDrop: (from: string, to: string) => boolean;
}) {
  const pieces = useMemo(() => markedPieces(fen, selectedMove), [fen, selectedMove]);
  const squareStyles = useMemo(() => {
    if (!selectedMove) return {};
    return {
      [selectedMove.from]: { backgroundColor: "rgb(97 193 143 / 34%)" },
      [selectedMove.to]: { backgroundColor: "rgb(97 193 143 / 48%)" },
    };
  }, [selectedMove]);
  const arrows = useMemo(
    () => bestMoveUci
      ? [{
          startSquare: bestMoveUci.slice(0, 2),
          endSquare: bestMoveUci.slice(2, 4),
          color: "#e7ba62",
        }]
      : [],
    [bestMoveUci],
  );

  return (
    <div className="chessboard-frame">
      <Chessboard
        options={{
          id: "endgame-review-board",
          position: fen,
          boardOrientation: orientation,
          pieces,
          arrows,
          squareStyles,
          showAnimations: true,
          animationDurationInMs: 180,
          allowDragging: true,
          allowDrawingArrows: false,
          onPieceDrop: ({ sourceSquare, targetSquare }) =>
            targetSquare ? onPieceDrop(sourceSquare, targetSquare) : false,
          lightSquareStyle: { backgroundColor: "#e9e5d8" },
          darkSquareStyle: { backgroundColor: "#718b76" },
          boardStyle: { borderRadius: "8px", overflow: "hidden" },
        }}
      />
    </div>
  );
}

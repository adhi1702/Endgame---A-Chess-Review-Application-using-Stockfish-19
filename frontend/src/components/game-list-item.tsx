import Link from "next/link";
import { CalendarDays, Trash2 } from "lucide-react";
import type { ReviewGame } from "@/lib/types";

export function GameListItem({
  game,
  onRemove,
}: {
  game: ReviewGame;
  onRemove?: (gameId: string) => void;
}) {
  return (
    <article className="game-list-item">
      <Link className="game-list-main" href={`/review/${game.id}`}>
        <span className="game-piece-mark">♘</span>
        <span className="game-list-names">
          <b>{game.whitePlayer} <i>vs</i> {game.blackPlayer}</b>
          <small>{game.event}</small>
        </span>
        <span className="game-list-opening">
          {game.opening ? (
            <>
              <b>{game.opening.name}</b>
              <small>{game.opening.side} · {game.opening.ecoCode}</small>
            </>
          ) : (
            <>
              <b>Opening not identified</b>
              <small>Import includes no opening header</small>
            </>
          )}
        </span>
        <span className="game-list-result">{game.result}</span>
        <span className="game-list-date">
          <CalendarDays size={14} /> {game.playedAt || "Date unknown"}
        </span>
      </Link>
      {onRemove && (
        <button
          className="icon-button remove-game"
          type="button"
          aria-label={`Remove ${game.whitePlayer} vs ${game.blackPlayer}`}
          onClick={() => onRemove(game.id)}
        >
          <Trash2 size={15} />
        </button>
      )}
    </article>
  );
}

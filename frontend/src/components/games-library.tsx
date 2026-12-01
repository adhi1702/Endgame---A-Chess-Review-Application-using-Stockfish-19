"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { useOpenImportDialog } from "@/components/app-shell";
import { useGames } from "@/providers/game-provider";
import { GameListItem } from "@/components/game-list-item";

export function GamesLibrary() {
  const { games, hydrated, removeGame } = useGames();
  const openImport = useOpenImportDialog();
  const [query, setQuery] = useState("");
  const filteredGames = games.filter((game) =>
    `${game.whitePlayer} ${game.blackPlayer} ${game.event} ${game.opening?.name ?? ""}`
      .toLocaleLowerCase()
      .includes(query.toLocaleLowerCase()),
  );

  if (!hydrated) return <div className="page-loading" aria-label="Loading session games" />;

  return (
    <section className="page library-page">
      <div className="page-heading-row">
        <div>
          <span className="eyebrow">SESSION LIBRARY</span>
          <h1>Your games</h1>
          <p>Available in this tab until it is closed.</p>
        </div>
        <button className="button button-primary" type="button" onClick={openImport}>
          <Plus size={16} /> Import a game
        </button>
      </div>

      {games.length > 0 && (
        <label className="game-search">
          <Search size={16} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search players, event, or opening"
          />
        </label>
      )}

      {filteredGames.length ? (
        <div className="game-list">
          {filteredGames.map((game) => (
            <GameListItem key={game.id} game={game} onRemove={removeGame} />
          ))}
        </div>
      ) : (
        <div className="empty-workspace">
          <span className="empty-icon"><Search size={22} /></span>
          <h3>{games.length ? "No games match this search" : "No games in this tab yet"}</h3>
          <p>{games.length ? "Try another player or opening name." : "Import a PGN to start a temporary review."}</p>
          {!games.length && (
            <button className="button button-muted" type="button" onClick={openImport}>Import a game</button>
          )}
        </div>
      )}
    </section>
  );
}

"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, ChartNoAxesCombined, Plus, Sparkles } from "lucide-react";
import { GameListItem } from "@/components/game-list-item";
import { useOpenImportDialog } from "@/components/app-shell";
import { useGames } from "@/providers/game-provider";

export function Dashboard() {
  const { games, hydrated } = useGames();
  const openImport = useOpenImportDialog();
  const analyzed = games.filter((game) => game.analysisSummary).length;
  const recognized = games.filter((game) => game.opening).length;

  if (!hydrated) return <div className="page-loading" aria-label="Loading session games" />;

  return (
    <section className="page dashboard-page">
      <div className="dashboard-hero">
        <div>
          <span className="eyebrow">YOUR PRIVATE CHESS WORKSPACE</span>
          <h1>Make every move <em>mean more.</em></h1>
          <p>Review games, find the opening, and learn from each decision.</p>
        </div>
        <button className="button button-primary hero-action" type="button" onClick={openImport}>
          <Plus size={17} /> Import a game
        </button>
      </div>

      <div className="overview-stats">
        <article className="overview-stat">
          <span><BookOpen size={16} /> Games in this tab</span>
          <b>{games.length.toString().padStart(2, "0")}</b>
          <small>Stored in session storage</small>
        </article>
        <article className="overview-stat">
          <span><Sparkles size={16} /> Openings identified</span>
          <b>{recognized.toString().padStart(2, "0")}</b>
          <small>White systems and Black defenses</small>
        </article>
        <article className="overview-stat">
          <span><ChartNoAxesCombined size={16} /> Reviews completed</span>
          <b>{analyzed.toString().padStart(2, "0")}</b>
          <small>Analyzed locally by Stockfish</small>
        </article>
      </div>

      <div className="section-heading">
        <div>
          <span className="eyebrow">RECENT ACTIVITY</span>
          <h2>Games in this tab</h2>
        </div>
        {games.length > 0 && (
          <Link className="quiet-link" href="/games">Open library <ArrowRight size={15} /></Link>
        )}
      </div>

      {games.length ? (
        <div className="game-list">
          {games.slice(0, 5).map((game) => <GameListItem key={game.id} game={game} />)}
        </div>
      ) : (
        <div className="empty-workspace">
          <span className="empty-icon"><BookOpen size={22} /></span>
          <h3>A fresh board is waiting</h3>
          <p>Import a PGN to see the opening, explore variations, and review move quality.</p>
          <button className="button button-muted" type="button" onClick={openImport}>
            <Plus size={16} /> Import your first game
          </button>
        </div>
      )}

      <div className="privacy-callout">
        <span className="privacy-icon"><Sparkles size={18} /></span>
        <div>
          <span className="eyebrow">PRIVATE BY DESIGN</span>
          <p>PGNs and analysis stay in this browser tab. Nothing is sent to a game database.</p>
        </div>
      </div>
    </section>
  );
}

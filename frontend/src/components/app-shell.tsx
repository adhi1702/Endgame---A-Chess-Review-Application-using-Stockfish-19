"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BookOpen,
  Clock3,
  LayoutDashboard,
  Plus,
} from "lucide-react";
import { ImportGameDialog } from "@/components/import-game-dialog";
import { useGames } from "@/providers/game-provider";

const ImportDialogContext = createContext<(() => void) | null>(null);

export function useOpenImportDialog() {
  const openDialog = useContext(ImportDialogContext);
  if (!openDialog) throw new Error("useOpenImportDialog must be used within AppShell.");
  return openDialog;
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const { games, storageError, importGame } = useGames();
  const [importOpen, setImportOpen] = useState(false);
  const [toast, setToast] = useState("");

  function openImportedGame(pgn: string) {
    const game = importGame(pgn);
    setImportOpen(false);
    router.push(`/review/${game.id}`);
    setToast("Game added to this tab's session");
    window.setTimeout(() => setToast(""), 3200);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="Endgame overview">
          <span className="brand-mark"><Activity size={19} /></span>
          <span className="brand-word">
            ENDGAME
            <small>CHESS REVIEW</small>
          </span>
        </Link>

        <div className="workspace-card">
          <span className="workspace-avatar">E</span>
          <span>
            <b>Personal workspace</b>
            <small>Private to this tab</small>
          </span>
        </div>

        <div className="nav-section-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Workspace">
          <Link className={pathname === "/" ? "active" : ""} href="/">
            <LayoutDashboard size={17} /> Overview
          </Link>
          <Link className={pathname.startsWith("/games") ? "active" : ""} href="/games">
            <BookOpen size={17} /> Games
            <span className="nav-count">{games.length}</span>
          </Link>
          <button type="button" onClick={() => setImportOpen(true)}>
            <Plus size={17} /> Import a game
          </button>
        </nav>

        <div className="sidebar-note">
          <Clock3 size={15} />
          <span>
            Session storage
            <small>Cleared when this tab closes</small>
          </span>
        </div>

        <div className="sidebar-footer">
          <span className="workspace-avatar small">E</span>
          <span>
            <b>Guest</b>
            <small>No account required</small>
          </span>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Endgame</span>
            <span className="breadcrumb-separator">/</span>
            <b>{pathname.startsWith("/review") ? "Game review" : pathname.startsWith("/games") ? "Games" : "Overview"}</b>
          </div>
          <span className="session-indicator"><i /> This tab only</span>
        </header>

        <nav className="mobile-nav" aria-label="Main navigation">
          <Link className={pathname === "/" ? "active" : ""} href="/">
            <LayoutDashboard size={17} /> Home
          </Link>
          <Link className={pathname.startsWith("/games") ? "active" : ""} href="/games">
            <BookOpen size={17} /> Games
          </Link>
          <button type="button" onClick={() => setImportOpen(true)}>
            <Plus size={17} /> Import
          </button>
        </nav>

        {storageError && <p className="storage-warning" role="status">{storageError}</p>}
        <main className="main-content">
          <ImportDialogContext.Provider value={() => setImportOpen(true)}>
            {children}
          </ImportDialogContext.Provider>
        </main>
      </div>

      {importOpen && (
        <ImportGameDialog
          onClose={() => setImportOpen(false)}
          onImport={openImportedGame}
        />
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

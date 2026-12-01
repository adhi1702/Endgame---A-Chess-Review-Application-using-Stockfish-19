"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { parsePgn } from "@/lib/pgn";
import type { ReviewGame } from "@/lib/types";

const storageKey = "endgame.review.session.v1";

type GameContextValue = {
  games: ReviewGame[];
  hydrated: boolean;
  storageError: string | null;
  importGame: (pgn: string) => ReviewGame;
  updateGame: (game: ReviewGame) => void;
  removeGame: (gameId: string) => void;
};

const GameContext = createContext<GameContextValue | null>(null);

function isReviewGame(value: unknown): value is ReviewGame {
  if (!value || typeof value !== "object") return false;
  const game = value as Partial<ReviewGame>;
  return (
    typeof game.id === "string" &&
    typeof game.pgn === "string" &&
    typeof game.initialFen === "string" &&
    Array.isArray(game.moves)
  );
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [games, setGames] = useState<ReviewGame[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [restoreFailed, setRestoreFailed] = useState(false);
  const [changedAfterRestoreFailure, setChangedAfterRestoreFailure] = useState(false);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(storageKey);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (!Array.isArray(parsed) || !parsed.every(isReviewGame)) {
          throw new Error("Saved game data has an unexpected shape.");
        }
        setGames(parsed);
      }
    } catch (error) {
      console.error("Could not restore this tab's game session.", error);
      setRestoreFailed(true);
      setStorageError("This tab's saved games could not be restored.");
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (restoreFailed && !changedAfterRestoreFailure) return;
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(games));
      setStorageError(null);
    } catch (error) {
      console.error("Could not save this tab's game session.", error);
      setStorageError("Session storage is unavailable; games may not survive a refresh.");
    }
  }, [games, hydrated, restoreFailed, changedAfterRestoreFailure]);

  const importGame = useCallback((pgn: string) => {
    const game = parsePgn(pgn);
    if (restoreFailed) setChangedAfterRestoreFailure(true);
    setGames((current) => [game, ...current]);
    return game;
  }, [restoreFailed]);

  const updateGame = useCallback((game: ReviewGame) => {
    if (restoreFailed) setChangedAfterRestoreFailure(true);
    setGames((current) => current.map((item) => item.id === game.id ? game : item));
  }, [restoreFailed]);

  const removeGame = useCallback((gameId: string) => {
    if (restoreFailed) setChangedAfterRestoreFailure(true);
    setGames((current) => current.filter((game) => game.id !== gameId));
  }, [restoreFailed]);

  const value = useMemo(
    () => ({ games, hydrated, storageError, importGame, updateGame, removeGame }),
    [games, hydrated, storageError, importGame, updateGame, removeGame],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGames(): GameContextValue {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGames must be used within GameProvider.");
  return context;
}

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { GameProvider } from "@/providers/game-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Endgame — Chess Review",
  description: "Private, browser-based chess game review with Stockfish.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <GameProvider>
          <AppShell>{children}</AppShell>
        </GameProvider>
      </body>
    </html>
  );
}

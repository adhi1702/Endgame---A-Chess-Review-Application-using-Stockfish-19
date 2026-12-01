import { describe, expect, it } from "vitest";
import { parsePgn } from "./pgn";

describe("PGN import", () => {
  it("preserves game headers and records each move position", () => {
    const game = parsePgn(
      `[Event "Club match"]
[White "Ada"]
[Black "Lin"]
[Date "2025.04.12"]
[Result "1-0"]

1. d4 d5 2. c4 e6 1-0`,
    );

    expect(game.whitePlayer).toBe("Ada");
    expect(game.blackPlayer).toBe("Lin");
    expect(game.event).toBe("Club match");
    expect(game.playedAt).toBe("2025.04.12");
    expect(game.result).toBe("1-0");
    expect(game.moves).toHaveLength(4);
    expect(game.moves[0]).toMatchObject({ san: "d4", color: "w", ply: 1 });
    expect(game.moves[3]).toMatchObject({ san: "e6", color: "b", ply: 4 });
    expect(game.moves[3].fenAfter).toBeTruthy();
  });

  it("rejects empty or move-free PGNs", () => {
    expect(() => parsePgn("  ")).toThrow("Paste a PGN");
    expect(() => parsePgn('[Event "No moves"]\n[Result "*"]')).toThrow("contains no moves");
  });
});

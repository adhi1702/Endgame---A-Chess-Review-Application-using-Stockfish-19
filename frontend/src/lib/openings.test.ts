import { describe, expect, it } from "vitest";
import { parsePgn } from "./pgn";

describe("opening recognition", () => {
  it("identifies a White opening from the played line", () => {
    const game = parsePgn("1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 *");

    expect(game.opening).toEqual({
      ecoCode: "C50",
      name: "Italian Game: Giuoco Piano",
    });
  });

  it("identifies a Black defense from the played line", () => {
    const game = parsePgn(
      "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 *",
    );

    expect(game.opening).toEqual({
      ecoCode: "B90",
      name: "Sicilian Defense: Najdorf Variation",
    });
  });

  it("recognizes less common White openings from the full TSV dataset", () => {
    const game = parsePgn("1. b3 e5 2. Bb2 Nc6 3. e3 d5 *");

    expect(game.opening).toEqual({
      ecoCode: "A01",
      name: "Nimzo-Larsen Attack: Modern Variation",
    });
  });
});

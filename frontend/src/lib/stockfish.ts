import type { EngineResult } from "./types";

type EngineListener = (line: string) => void;

type ParsedInfo = {
  depth: number;
  evaluation: number;
  principalVariation: string[];
};

function parseInfoLine(line: string, sideToMove: "w" | "b"): ParsedInfo | null {
  const scoreMatch = line.match(/\bscore\s+(cp|mate)\s+(-?\d+)/);
  const depthMatch = line.match(/\bdepth\s+(\d+)/);
  if (!scoreMatch || !depthMatch) return null;

  const rawScore = Number.parseInt(scoreMatch[2], 10);
  const sideScore = scoreMatch[1] === "mate"
    ? Math.sign(rawScore) * (100 - Math.min(99, Math.abs(rawScore)) * 0.01)
    : rawScore / 100;
  const principalVariation = line.match(/\bpv\s+(.+)$/)?.[1].split(/\s+/) ?? [];

  return {
    depth: Number.parseInt(depthMatch[1], 10),
    evaluation: sideToMove === "w" ? sideScore : -sideScore,
    principalVariation,
  };
}

class StockfishEngine {
  private readonly worker: Worker;
  private readonly listeners = new Set<EngineListener>();
  private readonly ready: Promise<void>;
  private readyResolved = false;
  private commandQueue: Promise<void> = Promise.resolve();

  constructor() {
    this.worker = new Worker("/engine/stockfish-19-lite-single.js");
    this.ready = new Promise((resolve, reject) => {
      this.worker.onmessage = ({ data }: MessageEvent<string>) => {
        const line = String(data).trim();
        if (line === "uciok") {
          this.worker.postMessage("isready");
          return;
        }
        if (line === "readyok") {
          this.readyResolved = true;
          resolve();
          return;
        }
        this.listeners.forEach((listener) => listener(line));
      };
      this.worker.onerror = (event) => {
        const error = new Error(`Stockfish worker failed: ${event.message}`);
        if (!this.readyResolved) reject(error);
        this.listeners.forEach((listener) => listener(`engineerror ${error.message}`));
      };
      this.worker.postMessage("uci");
    });
  }

  analyze(fen: string, depth = 11): Promise<EngineResult> {
    const result = this.commandQueue.then(() => this.analyzePosition(fen, depth));
    this.commandQueue = result.then(() => undefined, () => undefined);
    return result;
  }

  private async analyzePosition(fen: string, depth: number): Promise<EngineResult> {
    await this.ready;

    return new Promise((resolve, reject) => {
      let latestInfo: ParsedInfo | null = null;
      const sideToMove = fen.split(" ")[1] === "b" ? "b" : "w";
      const timeout = window.setTimeout(() => {
        unsubscribe();
        reject(new Error("Stockfish took too long to analyze this position."));
      }, 45_000);
      const unsubscribe = this.subscribe((line) => {
        if (line.startsWith("engineerror ")) {
          window.clearTimeout(timeout);
          unsubscribe();
          reject(new Error(line.slice("engineerror ".length)));
          return;
        }
        if (line.startsWith("info ")) {
          const parsed = parseInfoLine(line, sideToMove);
          if (parsed && (!latestInfo || parsed.depth >= latestInfo.depth)) {
            latestInfo = parsed;
          }
          return;
        }
        if (line.startsWith("bestmove ")) {
          window.clearTimeout(timeout);
          unsubscribe();
          const bestMove = line.split(/\s+/)[1];
          resolve({
            evaluation: latestInfo?.evaluation ?? 0,
            bestMoveUci: bestMove && bestMove !== "(none)" && bestMove !== "0000" ? bestMove : null,
            principalVariation: latestInfo?.principalVariation ?? [],
            depth: latestInfo?.depth ?? depth,
          });
        }
      });

      this.worker.postMessage(`position fen ${fen}`);
      this.worker.postMessage(`go depth ${depth}`);
    });
  }

  private subscribe(listener: EngineListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

let engine: StockfishEngine | null = null;

export function getStockfishEngine(): StockfishEngine {
  engine ??= new StockfishEngine();
  return engine;
}

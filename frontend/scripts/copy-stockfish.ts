import { copyFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const packageDirectory = dirname(require.resolve("stockfish"));
const engineDirectory = join(packageDirectory, "bin");
const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const publicDirectory = resolve(scriptDirectory, "../public/engine");
const engineFiles = [
  "stockfish-19-lite-single.js",
  "stockfish-19-lite-single.wasm",
];

async function prepareEngine() {
  await mkdir(publicDirectory, { recursive: true });

  for (const file of engineFiles) {
    await copyFile(join(engineDirectory, file), join(publicDirectory, file));
  }
}

prepareEngine().catch((error: unknown) => {
  console.error("Could not prepare Stockfish browser assets.", error);
  process.exitCode = 1;
});

"use client";

import { useRef, useState, type FormEvent } from "react";
import { FileUp, X } from "lucide-react";

const samplePgn = `[Event "Casual Game"]
[White "Player 1"]
[Black "Player 2"]
[Result "*"]

1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 *`;

export function ImportGameDialog({
  onClose,
  onImport,
}: {
  onClose: () => void;
  onImport: (pgn: string) => void;
}) {
  const [pgn, setPgn] = useState(samplePgn);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      onImport(pgn);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The game could not be imported.");
    }
  }

  async function loadFile(file?: File) {
    if (!file) return;
    try {
      setPgn(await file.text());
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not read the selected PGN file.");
    }
  }

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="import-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-title"
      >
        <div className="dialog-heading">
          <div>
            <span className="eyebrow">TEMPORARY SESSION REVIEW</span>
            <h2 id="import-title">Bring in a game</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close import dialog">
            <X size={18} />
          </button>
        </div>
        <p className="dialog-description">
          Paste a PGN or choose a file. Games stay in this tab’s session storage.
        </p>
        <form onSubmit={submit}>
          <textarea
            className="pgn-textarea"
            value={pgn}
            onChange={(event) => setPgn(event.target.value)}
            aria-label="PGN text"
            placeholder={'[White "White"]\n[Black "Black"]\n\n1. e4 e5 ...'}
            spellCheck={false}
          />
          <input
            ref={fileInput}
            className="visually-hidden"
            type="file"
            accept=".pgn,.txt,text/plain"
            onChange={(event) => loadFile(event.target.files?.[0])}
          />
          <div className="dialog-footer">
            <button
              className="button button-muted"
              type="button"
              onClick={() => fileInput.current?.click()}
            >
              <FileUp size={16} /> Choose PGN
            </button>
            <button className="button button-primary" type="submit">Import game</button>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
        </form>
      </section>
    </div>
  );
}
